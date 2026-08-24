const express = require('express');
const { orderPlace, orderStatus, myOrders, orderDetails , } = require('../../controller/website/order.controller');
const multer = require('multer')
const upload = multer({ dest: 'uploads' })              //folder banaka ka kam krega

const routes = express.Router();

module.exports = server => {

    routes.post('/place-order', upload.none(), orderPlace);

    routes.post('/order-status', upload.none(), orderStatus);

    routes.post('/my-orders', upload.none(), myOrders);

    routes. post('/order-details', upload.none(),orderDetails);
    
    server.use('/api/website/checkout', routes)
}