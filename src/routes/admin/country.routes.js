const express = require('express');
const { create, view, details, update, changeStatus, destroy ,  } = require('../../controller/admin/country.controller');

const routes = express.Router();

// routes.use(validate);


module.exports = server => {

    routes.post('/create', create);

    routes.post('/view', view);

    routes.post('/details/:id', details);

    routes.put('/update/:id', update);

    routes.put('/change-status', changeStatus);

    routes.put('/delete', destroy);

    
    server.use('/api/admin/country', routes)
}