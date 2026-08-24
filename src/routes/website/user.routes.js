const express = require('express');
const { register, login, viewProfile, updateProfile, changePassword, forgotPassword, resetPassword } = require('../../controller/website/user.controller');
const multer = require('multer')
multer({ dest: 'uploads/users' })              //folder banaka ka kam krega
const path = require('path')

const routes = express.Router();


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/users')
    },
    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + extension)
    }
})

const upload = multer({ storage: storage })

module.exports = server => {


    routes.post('/register', upload.single('image'), register);

    routes.post('/login', upload.none(), login);

    routes.post('/view-profile', upload.none(), viewProfile);

    routes.put('/update-profile', upload.single("image"), updateProfile);

    routes.put('/change-password', upload.none(), changePassword);

    routes.post('/forgot-password', upload.none(), forgotPassword);

    routes.put('/reset-password', upload.none(), resetPassword);


    server.use('/api/website/user', routes)
}