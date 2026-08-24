const express = require('express');
const { view, changeStatus, destroy } = require('../../controller/admin/user.controller');

const routes = express.Router();

module.exports = server => {
    routes.post('/view', view);
    routes.put('/change-status', changeStatus);
    routes.put('/delete', destroy);

    server.use('/api/admin/user', routes);
};
