const express = require('express');
const multer = require('multer');
const { create } = require('../../controller/website/contact.controller');

const routes = express.Router();
const upload = multer();

module.exports = (server) => {
    routes.post('/create', upload.none(), create);

    server.use('/api/website/contact', routes);
};
