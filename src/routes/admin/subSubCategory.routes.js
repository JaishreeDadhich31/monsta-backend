const express = require('express');
const { parentCategory, subCategory, create, view, details, update, changeStatus, destroy } = require('../../controller/admin/subSubCategory.controller')
const multer = require('multer')
multer({ dest: 'uploads/categories' })              //folder banaka ka kam krega
const path = require('path');

const routes = express.Router();


    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, 'uploads/categories')
        },
        filename: function (req, file, cb) {
            const extension = path.extname(file.originalname); 
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
            cb(null, file.fieldname + '-' + uniqueSuffix + extension)
        }
    })

    const upload = multer({ storage: storage })

module.exports = server => {



    // const uploadMiddleware = upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 8 }])

    routes.post('/parent-category', upload.none(), parentCategory);

    routes.post('/sub-category', upload.none(), subCategory);

    routes.post('/create', upload.single('image'), create);

    routes.post('/view', upload.none(), view);

    routes.post('/details/:id', upload.none(), details);

    routes.put('/update/:id', upload.single("image"), update);

    routes.put('/change-status', upload.none(), changeStatus);

    routes.put('/delete', upload.none(), destroy);


    server.use('/api/admin/sub-sub-category', routes)
}