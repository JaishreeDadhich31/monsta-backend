const express = require('express');
const { create, view, details, update, changeStatus, destroy } = require('../../controller/admin/testimonial.controller');

const multer = require('multer');
const path = require('path');

const routes = express.Router();

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/testimonial');
    },
    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
    }
});

const upload = multer({ storage });

module.exports = server => {

    routes.post('/create', upload.single("image"), create);

    routes.post('/view', upload.none(), view);

    routes.post('/details/:id', upload.none(), details);

    routes.put('/update/:id', upload.single("image"), update);

    routes.put('/change-status', upload.none(), changeStatus);

    routes.put('/delete', upload.none(), destroy);

    server.use('/api/admin/testimonial', routes);
}