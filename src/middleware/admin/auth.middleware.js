const jwt = require('jsonwebtoken');
const userModel = require('../../models/user');

const adminAuth = async (request, response, next) => {
    try {
        const authHeader = request.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return response.status(401).send({
                _status: false,
                _message: 'Authorization token is required !!'
            });
        }

        const token = authHeader.split(' ')[1];
        const verifyToken = jwt.verify(token, process.env.secret_key);

        const admin = await userModel.findOne({
            _id: verifyToken.userData._id,
            role_type: 'Admin',
            status: true,
            deleted_at: null
        }).select('_id name email role_type status');

        if (!admin) {
            return response.status(403).send({
                _status: false,
                _message: 'Unauthorized admin access !!'
            });
        }

        request.admin = admin;
        next();
    } catch (error) {
        return response.status(401).send({
            _status: false,
            _message: 'Invalid or expired token !!'
        });
    }
};

module.exports = adminAuth;
