const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const adminAuth = require('./src/middleware/admin/auth.middleware');

const publicAdminApiRoutes = new Set([
    'POST /category/view',
    'POST /sub-category/view',
    'POST /sub-sub-category/view',
    'POST /product/view',
    'POST /material/view',
    'POST /color/view',
    'POST /faq/view',
    'POST /whychooseus/view',
    'POST /testimonial/view',
    'POST /newsletter/create'
]);


// excectuable function

const server = express(); 

server.use(express.json());

server.use(bodyParser.json());

server.use(cors());

server.use(express.urlencoded({extended : true}));


server.get('/' , (request , response)=>{
        response.send('server is working fine .');
})

server.use('/uploads' , express.static('uploads'))

// website routes
require('./src/routes/website/user.routes')(server)

require('./src/routes/website/order.routes')(server)

require('./src/routes/website/contact.routes')(server)


// admin routes

require('./src/routes/admin/auth.routes')(server)

// Website ke read-only data endpoints public hain; baaki admin APIs valid Admin token ke saath chalengi.
server.use('/api/admin', (request, response, next) => {
    const requestKey = `${request.method} ${request.path}`;

    if (publicAdminApiRoutes.has(requestKey)) {
        return next();
    }

    return adminAuth(request, response, next);
});

require('./src/routes/admin/material.routes')(server)

require('./src/routes/admin/color.routes')(server)

require('./src/routes/admin/category.routes')(server)

require('./src/routes/admin/subCategory.routes')(server)

require('./src/routes/admin/subSubCategory.routes')(server)

require('./src/routes/admin/product.routes')(server)

require('./src/routes/admin/faq.routes')(server)

require('./src/routes/admin/country.routes')(server)

require('./src/routes/admin/whychooseus.routes')(server)

require('./src/routes/admin/testimonial.routes')(server)

require('./src/routes/admin/sliders.routes')(server)

require('./src/routes/admin/order.routes')(server)

require('./src/routes/admin/user.routes')(server)

require('./src/routes/admin/contact.routes')(server)

require('./src/routes/admin/newsletter.routes')(server)

server.listen(5000 , ()=>{
    // mongoose.connect('mongodb://127.0.0.1:27017/project_db')
    mongoose.connect("mongodb://jaishreedb:jaishree1234@ac-djppbym-shard-00-00.hb1i4f5.mongodb.net:27017,ac-djppbym-shard-00-01.hb1i4f5.mongodb.net:27017,ac-djppbym-shard-00-02.hb1i4f5.mongodb.net:27017/?ssl=true&replicaSet=atlas-58owaw-shard-0&authSource=admin&appName=Cluster0")
    .then(
        () => console.log('Connected!')
    );

    console.log('server  is working fine .');
})
