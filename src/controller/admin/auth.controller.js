const userModel = require('../../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (request, response) => {
    try {
        if (!request.body.email || !request.body.password) {
            return response.send({
                _status: false,
                _message: 'Email and password are required !!'
            });
        }

        const admin = await userModel.findOne({
            email: request.body.email,
            role_type: 'Admin',
            deleted_at: null
        });

        if (!admin) {
            return response.send({
                _status: false,
                _message: "Admin email id doesn't exist !!"
            });
        }

        const verifyPassword = await bcrypt.compare(request.body.password, admin.password);

        if (!verifyPassword) {
            return response.send({
                _status: false,
                _message: 'Password is incorrect !!'
            });
        }

        if (!admin.status) {
            return response.send({
                _status: false,
                _message: 'Admin account is deactivated !!'
            });
        }

        const token = jwt.sign({
            userData: {
                _id: admin._id,
                email: admin.email,
                role_type: admin.role_type
            }
        }, process.env.secret_key);

        return response.send({
            _status: true,
            _token: token,
            _message: 'Admin login successfully !!',
            _data: {
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role_type: admin.role_type
            }
        });
    } catch (error) {
        console.error('Admin login error:', error);
        return response.send({
            _status: false,
            _message: 'Something went wrong !!'
        });
    }
};
