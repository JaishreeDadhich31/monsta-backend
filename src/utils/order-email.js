const nodemailer = require('nodemailer');

const ORDER_STATUSES = {
    1: 'Order placed',
    2: 'Order received',
    3: 'In transit',
    4: 'Out for delivery',
    5: 'Completed',
    6: 'Cancelled',
    7: 'Failed'
};

const getCustomerEmail = (order) => order.billing_address?.email || order.shipping_address?.email;

const sendOrderEmail = async ({ order, subject, heading, message }) => {
    const customerEmail = getCustomerEmail(order);

    if (!customerEmail) {
        console.warn(`Order email skipped: no customer email for order ${order.order_number || order._id}.`);
        return;
    }

    if (!process.env.gmail_email || !process.env.gmail_app_password) {
        console.error('Order email skipped: Gmail credentials are not configured.');
        return;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.gmail_email,
            pass: process.env.gmail_app_password
        }
    });

    try {
        await transporter.sendMail({
            from: process.env.gmail_email,
            to: customerEmail,
            subject,
            html: `
                <h2>${heading}</h2>
                <p>Hello ${order.name},</p>
                <p>${message}</p>
                <p><strong>Order number:</strong> ${order.order_number}</p>
                <p><strong>Order total:</strong> &#8377;${Number(order.net_amount || 0).toLocaleString('en-IN')}</p>
                <p>Thank you for shopping with Monsta Furniture.</p>
            `
        });
    } catch (error) {
        console.error(`Unable to send order email for ${order.order_number || order._id}:`, error.message);
    }
};

const sendOrderConfirmationEmail = (order) => sendOrderEmail({
    order,
    subject: `Order confirmed: ${order.order_number}`,
    heading: 'Your order has been confirmed',
    message: 'We have received your payment and are processing your order.'
});

const sendOrderStatusEmail = (order) => {
    const status = ORDER_STATUSES[order.order_status] || 'Updated';

    return sendOrderEmail({
        order,
        subject: `Order update: ${order.order_number}`,
        heading: 'Your order status has been updated',
        message: `Your order status is now <strong>${status}</strong>.`
    });
};

module.exports = { sendOrderConfirmationEmail, sendOrderStatusEmail };
