const express = require('express');
const { parentCategory, subCategory, subSubCategory, colors, materials, create, view, details, update, changeStatus, destroy, } = require('../../controller/admin/product.controller');
const multer = require('multer')
multer({ dest: 'uploads/products' })              //folder banaka ka kam krega
const path = require('path')

const routes = express.Router();


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/products')
    },
    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + extension)
    }
})

const upload = multer({ storage: storage })

const uploadMiddleware = upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 8 }])

module.exports = server => {


    routes.post('/parent-category', upload.none(), parentCategory);

    routes.post('/sub-category', upload.none(), subCategory);

    routes.post('/sub-sub-category', upload.none(), subSubCategory);

    routes.post('/colors', upload.none(), colors);

    routes.post('/materials', upload.none(), materials);

    routes.post('/create', uploadMiddleware, create);

    routes.post('/view', upload.none(), view);

    routes.post('/details/:id', upload.none(), details);

    routes.put('/update/:id', uploadMiddleware, update);

    routes.put('/change-status', upload.none(), changeStatus);

    routes.put('/delete', upload.none(), destroy);


    server.use('/api/admin/product', routes)
}