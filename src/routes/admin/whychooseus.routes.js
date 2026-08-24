const express = require('express');
const multer = require('multer');
const path = require('path');

const { create, view, details, update, changeStatus, destroy } = require('../../controller/admin/whychooseus.controller');

const routes = express.Router();

const upload = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, 'uploads/whychooseus');
        },
        filename: function (req, file, cb) {
            cb(null, Date.now() + path.extname(file.originalname));
        }
    })
});

module.exports = server => {

    routes.post('/create', upload.single('image'), create);

    routes.post('/view', view);

    routes.post('/details/:id', details);

    routes.put('/update/:id', upload.single('image'), update);

    routes.put('/change-status', changeStatus);

    routes.put('/delete', destroy);

    server.use('/api/admin/whychooseus', routes);
}