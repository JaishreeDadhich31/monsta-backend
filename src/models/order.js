const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({

        user_id: {
                type: String,
                required: [true, 'User Id is required'],
        },

        name: {
                type: String,
                required: [true, 'Name is required'],
                match: /^[a-zA-Z ]{2,15}$/,
        },

        mobile_number: {
                type: String,
                required: [true, 'Mobile Number is required'],
        },

        order_number: {
                type: String,
                required: [true, 'Order Number is required'],
        },

        order_id: {
                type: String,
                default: '',
        },

        payment_id: {
                type: String,
                default: '',
        },

        order_note: {
                type: String,
                default: '',
        },

        billing_address: {
                type: JSON,
                required: [true, 'Billing Address is required'],
        },

        shipping_address: {
                type: JSON,
                required: [true, 'Shipping Address is required'],
        },

        product_info: {
                type: Array,
                required: [true, 'Product info is required'],
        },

        total_amount: {
                type: Number,
                required: [true, 'Total Amount is required'],
        },

        discount_amount: {
                type: Number,
                required: [true, 'Discount Amount is required'],
        },

        net_amount: {
                type: Number,
                required: [true, 'Net Amount is required'],
        },

        payment_status: {
                type: Number,
                default: 1 // 1-pending 2- success 3 - falied
        },

        order_status: {
                type: Number,
                default: 1 // 1- order placed 2- order received 3- in transit 4- out for delivery  5- completed 6- cancelled 7 - failed
        },

        created_at: {
                type: Date,
                default: Date()
        },
        update_at: {
                type: Date,
                default: Date()
        },
        deleted_at: {
                type: Date,
                default: null
        }
});

const orderModel = mongoose.model('orders', schema);

module.exports = orderModel;