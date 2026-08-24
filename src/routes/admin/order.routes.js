const express = require('express');
const multer = require('multer');
const { view, details, updateStatus, destroy } = require('../../controller/admin/order.controller');

const routes = express.Router();
const upload = multer();

module.exports = (server) => {
    routes.post('/view', upload.none(), view);
    routes.get('/details/:id', details);
    routes.put('/update-status/:id', upload.none(), updateStatus);
    routes.put('/delete', upload.none(), destroy);

    server.use('/api/admin/order', routes);
};
