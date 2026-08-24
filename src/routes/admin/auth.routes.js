const express = require('express');
const multer = require('multer');
const { login } = require('../../controller/admin/auth.controller');

const routes = express.Router();
const upload = multer();

module.exports = server => {
    routes.post('/login', upload.none(), login);

    server.use('/api/admin/auth', routes);
};
