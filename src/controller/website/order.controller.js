const orderModel = require("../../models/order")
const bcrypt = require('bcrypt');
const saltRounds = 10;
var jwt = require('jsonwebtoken');
var nodemailer = require('nodemailer');
const Razorpay = require('razorpay');
const { sendOrderConfirmationEmail } = require('../../utils/order-email');
require('dotenv').config()


var instance = new Razorpay({
    key_id: process.env.razorpay_key_id,
    key_secret: process.env.razorpay_key_secret,
});

exports.orderPlace = async (request, response) => {

    try {

        // Extract and verfiy token
        var authHeader = request.headers.authorization;

        if (!authHeader) {
            return response.send({
                _status: false,
                _message: 'Authorization token is required  !!',
                deleted_at: null
            })
        }

        var token = authHeader.split(' ');

        if (!token[1]) {
            return response.send({
                _status: false,
                _message: 'Invaild token !!',
                deleted_at: null
            })
        }

        var verifyToken = await jwt.verify(token[1], process.env.secret_key);

        const netAmount = Number(request.body.net_amount);

        if (!Number.isFinite(netAmount) || netAmount <= 0) {
            return response.status(400).send({
                _status: false,
                _message: 'A valid net amount is required.',
                _data: null
            });
        }

        // Reuse an identical recent unpaid order when a customer retries the
        // payment flow, so repeat clicks cannot create duplicate orders.
        const tenMinutesAgo = new Date(Date.now() - (10 * 60 * 1000));
        const pendingDuplicate = await orderModel.findOne({
            user_id: verifyToken.userData._id,
            payment_status: 1,
            order_status: 1,
            net_amount: netAmount,
            product_info: request.body.product_info,
            created_at: { $gte: tenMinutesAgo }
        }).sort({ created_at: -1 });

        if (pendingDuplicate) {
            return response.send({
                _status: true,
                _message: 'An unpaid order already exists. Continuing with the same payment.',
                _data: pendingDuplicate,
            });
        }

        // Razorpay accepts amounts only in the smallest currency unit (paise).
        const amountInPaise = Math.round(netAmount * 100);

        if (!process.env.razorpay_key_id || !process.env.razorpay_key_secret) {
            console.error('Razorpay credentials are not configured.');
            return response.status(500).send({
                _status: false,
                _message: 'Payment service is not configured. Please contact support.',
                _data: null
            });
        }

        var totalOrders = await orderModel.find().countDocuments();

        var saveData = { ...request.body };

        saveData.user_id = verifyToken.userData._id;

        saveData.order_number = 'MONSTA00' + (totalOrders + 1);


        // console.log("REQUEST BODY =>", request.body);
        // console.log("NET AMOUNT =>", request.body.net_amount);
        // console.log("AMOUNT SENT TO RAZORPAY =>", request.body.net_amount * 100);

        var createOrder = await instance.orders.create({
            "amount": amountInPaise,
            "currency": "INR",
            "receipt": saveData.order_number,
            "partial_payment": false,
        })

        saveData.order_id = createOrder.id;

        const result = await orderModel.create(saveData);

        return response.send({
            _status: true,
            _message: 'Order Placed successfully !!',
            _data: result,
        });
    } catch (error) {
        console.log(error);

        if (error.name === 'JsonWebTokenError') {
            return response.send({
                _status: false,
                _message: ' Invaild Token',
                _data: null
            });
        }

        if (error.name === 'TokenExpiredError') {
            return response.send({
                _status: false,
                _message: 'Token Expired',
                _data: null
            })
        }

        if (error.name === 'ValidationError') {
            var errorMessage = {};
            console.log(error);

            for (key in error.errors) {
                errorMessage[key] = error.errors[key].message

                // console.log(key);
            }

            return response.send({
                _status: false,
                _message: 'Validation Error.',
                _data: null,
                _error: error.message
            });
        }

        // Razorpay errors contain a safe description which lets the client show
        // the real checkout issue instead of a generic failure message.
        const razorpayMessage = error.error && error.error.description;
        var data = {
            _status: false,
            _message: razorpayMessage || error.message || 'Unable to place the order.',
            _data: null,
            _error: razorpayMessage || error.message
        };

        response.status(error.statusCode || 500).send(data);
    }
}

exports.orderStatus = async (request, response) => {

    try {
        // Extract and verfiy token
        var authHeader = request.headers.authorization;

        if (!authHeader) {
            return response.send({
                _status: false,
                _message: 'Authorization token is required  !!',
                deleted_at: null
            })
        }

        var token = authHeader.split(' ');

        if (!token[1]) {
            return response.send({
                _status: false,
                _message: 'Invaild token !!',
                deleted_at: null
            })
        }

        var verifyToken = await jwt.verify(token[1], process.env.secret_key);

        var checkPayment = await instance.payments.fetch(request.body.payment_id);

        if (checkPayment.order_id != request.body.order_id) {
            return response.send({
                _status: false,
                _message: 'Invaild Order Id !!',
                deleted_at: null
            })
        }

        if (checkPayment.status == 'authorized') {
            await instance.payments.capture(checkPayment.id, checkPayment.amount, checkPayment.currency)
        }

        if (checkPayment.status == 'failed') {
            var orderStatus = 7;
            var paymentStatus = 3;
        } else {
            var orderStatus = 2;
            var paymentStatus = 2;
        }


        //  update order status
        var updateOrder = await orderModel.updateOne({
            order_id: request.body.order_id,
        }, {
            $set: {
                payment_id: request.body.payment_id,
                order_status: orderStatus,
                payment_status: paymentStatus,
            }
        });

        var orderData = await orderModel.findOne({
            order_id: request.body.order_id
        });

        if (paymentStatus == 2) {
            await sendOrderConfirmationEmail(orderData);

            return response.send({
                _status: true,
                _message: 'Order Placed successfully',
                _payment_status: 1,
                _data: {
                    order: orderData,
                    payment: checkPayment
                }
            });
        } else {
            return response.send({
                _status: true,
                _message: 'Order Placed successfully',
                _payment_status: 0,
                _data: {
                    order: orderData,
                    payment: checkPayment
                }
            });
        }
    }
    catch (error) {
        console.error('update profile error:', error)

        if (error.name === 'JsonWebTokenError') {
            return response.send({
                _status: false,
                _message: ' Invaild Token',
                _data: null
            });
        }

        if (error.name === 'TokenExpiredError') {
            return response.send({
                _status: false,
                _message: 'Token Expired',
                _data: null
            })
        }

        if (error.name === 'ValidationError') {
            var errorMessage = {};
            console.log(error);

            for (key in error.errors) {
                errorMessage[key] = error.errors[key].message

                // console.log(key);
            }

            return response.send({
                _status: false,
                _message: 'Validation Error.',
                _data: null,
                _error: error.message
            });
        }

        var data = {
            _status: false,
            _message: 'Something went wrong',
            _data: null,
            _error: error
        };

        response.send(data);
    }


}

exports.myOrders = async (req, res) => {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.send({
                _status: false,
                _message: "Authorization token is required"
            });
        }

        const token = authHeader.split(" ");

        if (!token[1]) {
            return res.send({
                _status: false,
                _message: "Invalid Token"
            });
        }

        const verifyToken = jwt.verify(token[1], process.env.secret_key);

        const orders = await orderModel.find({
            user_id: verifyToken.userData._id
        }).sort({ createdAt: -1 });

        return res.send({
            _status: true,
            _message: "Orders fetched successfully",
            _data: orders
        });

    } catch (error) {

        return res.send({
            _status: false,
            _message: error.message,
            _data: null
        });

    }
};

exports.orderDetails = async (req, res) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.send({
                _status: false,
                _message: "Authorization token is required"
            });
        }

        const token = authHeader.split(" ");

        if (!token[1]) {
            return res.send({
                _status: false,
                _message: "Invalid Token"
            });
        }

        const verifyToken = jwt.verify(token[1], process.env.secret_key);

        const { order_id } = req.body;

        if (!order_id) {
            return res.send({
                _status: false,
                _message: "Order Id is required"
            });
        }

        const order = await orderModel.findOne({
            order_id: order_id,
            user_id: verifyToken.userData._id
        });

        if (!order) {
            return res.send({
                _status: false,
                _message: "Order not found"
            });
        }

        return res.send({
            _status: true,
            _message: "Order Details",
            _data: order
        });

    } catch (error) {

        return res.send({
            _status: false,
            _message: error.message,
            _data: null
        });

    }

};







// razorpay_payment_id: "pay_T885Ai75mLSnbn"   successfull
// razorpay_order_id: "order_T884lVBZ6HycX4"


// payment_id: 'pay_T889rxxtzL3J4y', order_id: 'order_T889IWeVclfwS0'  fail














// exports.myOrders = async (request, response) => {

//     // console.log(request.headers.authorization.split(' '))

//     try {
//         var token = request.headers.authorization.split(' ')

//         var verifyToken = await jwt.verify(token[1], process.env.secret_key);

//         userModel.findOne({
//             _id: verifyToken.userData._id
//         })
//             .then((result) => {
//                 var data = {
//                     _status: true,
//                     _message: 'Profile Fetched Successfully',
//                     _data: result
//                 }
//                 response.send(data);
//             })
//             .catch((error) => {
//                 var data = {
//                     _status: false,
//                     _message: 'Something went wrong !!',
//                     _data: null,
//                     _error: error
//                 }
//                 response.send(data);
//             })

//     } catch (error) {
//         var data = {
//             _status: false,
//             _message: 'Something went wrong !!'
//         }

//         response.send(data);
//     }
// }
