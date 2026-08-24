const express = require('express');
const multer = require('multer');
const { view, changeStatus, destroy } = require('../../controller/admin/contact.controller');

const routes = express.Router();
const upload = multer();

module.exports = (server) => {
    routes.post('/view', upload.none(), view);
    routes.put('/change-status', upload.none(), changeStatus);
    routes.put('/delete', upload.none(), destroy);

    server.use('/api/admin/contact', routes);
};
