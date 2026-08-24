const userModel = require("../../models/user")
const bcrypt = require('bcrypt');
const saltRounds = 10;
var jwt = require('jsonwebtoken');
var nodemailer = require('nodemailer');

exports.register = async (request, response) => {

    try {
        var checkEmail = await userModel.findOne({
            email: request.body.email,
            role_type: 'User',
            deleted_at: null
        })

        if (checkEmail) {
            var data = {
                _status: false,
                _message: 'Email id already exit !!'
            }
            response.send(data);
        }

        if (!request.body.password) {
            var data = {
                _status: false,
                _message: 'Passsword is required !!'
            }
            response.send(data);
        }

        var saveData = request.body;
        saveData.password = await bcrypt.hash(request.body.password, saltRounds)
        saveData.role_type = 'User'

        userModel(saveData).save()
            .then((result) => {
                var token = jwt.sign({ userData: result }, process.env.secret_key);

                const data = {
                    _status: true,
                    _token: token,
                    _message: 'Account create succesfully !!',
                    _data: result,
                }

                response.send(data);
            })
            .catch((error) => {

                var errorMessage = {};
                console.log(error);

                for (key in error.errors) {
                    errorMessage[key] = error.errors[key].message

                    // console.log(key);
                }

                const data = {
                    _status: false,
                    _message: 'Something Went Wrong.',
                    _data: null,
                    _error: errorMessage
                }
                response.send(data);
            })
    } catch (error) {
        var data = {
            _status: false,
            _message: 'Something went wrong !!'
        }

        response.send(data);
    }
}

exports.login = async (request, response) => {

    try {
        var checkEmail = await userModel.findOne({
            email: request.body.email,
            role_type: 'User',
            deleted_at: null
        })
 

        if (!checkEmail) {
            var data = {
                _status: false,
                _message: "Email id doesn't exit !!"
            }
            response.send(data);
        }

        if (!request.body.password) {
            var data = {
                _status: false,
                _message: 'Passsword is required !!'
            }
            response.send(data);
        }

        var verifyPassword = await bcrypt.compare(request.body.password, checkEmail.password)

        if (!verifyPassword) {
            var data = {
                _status: false,
                _message: 'Password is incorrect !!'
            }
            response.send(data);
        }

        if (!checkEmail.status) {
            var data = {
                _status: false,
                _message: 'Account is deactivated !!'
            }
            response.send(data);
        }

        var token = jwt.sign({ userData: checkEmail }, process.env.secret_key);

        var data = {
            _status: true,
            _token: token,
            _message: 'Login succesfully !!',
            _data: checkEmail,
        }

        response.send(data);
    }
    catch (error) {
        var data = {
            _status: false,
            _message: 'Something went wrong !!'
        }

        response.send(data);
    }
}

exports.viewProfile = async (request, response) => {

    // console.log(request.headers.authorization.split(' '))

    try {
        var token = request.headers.authorization.split(' ')

        var verifyToken = await jwt.verify(token[1], process.env.secret_key);

        userModel.findOne({
            _id: verifyToken.userData._id
        })
            .then((result) => {
                var data = {
                    _status: true,
                    _message: 'Profile Fetched Successfully',
                    _data: result
                }
                response.send(data);
            })
            .catch((error) => {
                var data = {
                    _status: false,
                    _message: 'Something went wrong !!',
                    _data: null,
                    _error: error
                }
                response.send(data);
            })

    } catch (error) {
        var data = {
            _status: false,
            _message: 'Something went wrong !!'
        }

        response.send(data);
    }
}

exports.updateProfile = async (request, response) => {

    try {
        // Extract and verfiy token
        var authHeader = request.headers.authorization;

        if (!authHeader) {
            return response.send({
                _status: false,
                _message: 'Authorization token is required  !!',
                deleted_at: null
            })
        }

        var token = authHeader.split(' ');

        if (!token[1]) {
            return response.send({
                _status: false,
                _message: 'Invaild token !!',
                deleted_at: null
            })
        }

        var verifyToken = await jwt.verify(token[1], process.env.secret_key);


        // find user by id 
        var user = await userModel.findOne({
            _id: verifyToken.userData._id,
            role_type: 'User',
            deleted_at: null
        })

        if (!user) {
            return response.send({
                _status: false,
                _message: 'User not found !!',
                deleted_at: null
            })
        }

        // prepare update data - fields only given
        var updateData = {};

        // update name if provided 
        if (request.body.name) {
            updateData.name = request.body.name;
        }

        //update email if provided  and check unqiness 
        if (request.body.email && request.body.email !== user.email) {
            var exixtingEmail = await userModel.findOne({
                email: request.body.email,
                _id: { $ne: verifyToken.userData._id },
                role_type: 'User',
                deleted_at: null
            });

            if (exixtingEmail) {
                return response.send({
                    _status: false,
                    _message: 'Email already in use bt another user!!',
                    deleted_at: null
                })
            }

            updateData.email = request.body.email;
        }

        // update mobile number 
        if (request.body.mobile_number) {
            updateData.mobile_number = request.body.mobile_number
        }

        // update gender 
        if (request.body.gender) {
            updateData.gender = request.body.gender
        }

        // update address
        if (request.body.address) {
            updateData.address = request.body.address
        }

        // update image 
        if (request.file) {
            updateData.image = request.body.filename
        }

        // set update time 
        updateData.updated_at = new Date();

        // update user profile
        var updateUser = await userModel.findByIdAndUpdate(
            verifyToken.userData._id,
            updateData,
            { new: true, runValidators: true }
        );

        return response.send({
            _status: true,
            _message: 'Profile updated successfully',
            _data: updateUser
        });

    } catch (error) {
        console.error('update profile error:', error)

        if (error.name === 'JsonWebTokenError') {
            return response.send({
                _status: false,
                _message: ' Invaild Token',
                _data: null
            });
        }

        if (error.name === 'TokenExpiredError') {
            return response.send({
                _status: false,
                _message: 'Token Expired',
                _data: null
            })
        }

        if (error.name === 'ValidationError') {
            var errorMessage = {};
            console.log(error);

            for (key in error.errors) {
                errorMessage[key] = error.errors[key].message

                // console.log(key);
            }

            return response.send({
                _status: false,
                _message: 'Validation Error.',
                _data: null,
                _error: error.message
            });
        }

        var data = {
            _status: false,
            _message: 'Something went wrong',
            _data: null,
            _error: error.message
        };

        response.send(data);
    }
}

exports.changePassword = async (request, response) => {

    try {
        // Extract and verfiy token
        var authHeader = request.headers.authorization;

        if (!authHeader) {
            return response.send({
                _status: false,
                _message: 'Authorization token is required  !!',
                deleted_at: null
            })
        }

        var token = authHeader.split(' ');

        if (!token[1]) {
            return response.send({
                _status: false,
                _message: 'Invaild token !!',
                deleted_at: null
            })
        }

        var verifyToken = await jwt.verify(token[1], process.env.secret_key);


        // find user by id 
        var user = await userModel.findOne({
            _id: verifyToken.userData._id,
            role_type: 'User',
            deleted_at: null
        })

        if (!user) {
            return response.send({
                _status: false,
                _message: 'User not found !!',
                deleted_at: null
            })
        }

        if (request.body) {
            if (!request.body.confirm_password || !request.body.new_password || !request.body.current_password) {
                var data = {
                    _status: false,
                    _message: "Required Field Missings !"
                }

                response.send(data)
            }
        }
        else {
            var data = {
                _status: false,
                _message: "Required Field Missings !!"
            }

            response.send(data)
        }
        console.log(request.body)

        var verifyPassword = await bcrypt.compare(request.body.current_password, user.password);

        if (!verifyPassword) {
            return response.send({
                _status: false,
                _message: 'Current Password is incorrect !'
            });
        }

        if (request.body.current_password == request.body.new_password) {
            var data = {
                _status: false,
                _message: "Current Password and new password can't be same !"
            }

            response.send(data)
        }

        if (request.body.confirm_password != request.body.new_password) {
            var data = {
                _status: false,
                _message: "Confirm Password and new password must be same !"
            }

            response.send(data)
        }

        // prepare update data - fields only given
        var updateData = {};

        updateData.password = await bcrypt.hash(request.body.confirm_password, saltRounds);

        // set update time 
        updateData.updated_at = new Date();

        // update user profile
        var updateUser = await userModel.findByIdAndUpdate(
            verifyToken.userData._id,
            updateData,
            { new: true, runValidators: true }
        );

        return response.send({
            _status: true,
            _message: 'Change password successfully',
            _data: updateUser
        });

    }
    catch (error) {
        console.error('update profile error:', error)

        if (error.name === 'JsonWebTokenError') {
            return response.send({
                _status: false,
                _message: ' Invaild Token',
                _data: null
            });
        }

        if (error.name === 'TokenExpiredError') {
            return response.send({
                _status: false,
                _message: 'Token Expired',
                _data: null
            })
        }

        if (error.name === 'ValidationError') {
            var errorMessage = {};
            console.log(error);

            for (key in error.errors) {
                errorMessage[key] = error.errors[key].message

                // console.log(key);
            }

            return response.send({
                _status: false,
                _message: 'Validation Error.',
                _data: null,
                _error: error.message
            });
        }

        var data = {
            _status: false,
            _message: 'Something went wrong',
            _data: null,
            _error: error.message
        };

        response.send(data);
    }


}

exports.forgotPassword = async (request, response) => {

    try {
        // Check if email is provided
        if (!request.body.email) {
            return response.send({
                _status: false,
                _message: 'Email is required !!'
            });
        }

        // Check if user exists
        var user = await userModel.findOne({
            email: request.body.email,
            role_type: 'User',
            deleted_at: null
        });

        if (!user) {
            return response.send({
                _status: false,
                _message: 'User with this email does not exist !!'
            });
        }

        // Generate reset token
        const resetToken = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.secret_key,
            { expiresIn: '1h' }
        );

        // Set expiry time (1 hour from now)
        const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

        // Save reset token and expiry to user
        await userModel.findByIdAndUpdate(
            user._id,
            {
                reset_token: resetToken,
                reset_token_expiry: tokenExpiry
            }
        );

        // Configure email transporter
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.gmail_email,
                pass: process.env.gmail_app_password
            }
        });

        // Create reset link - adjust frontend URL as needed
        const resetLink = `${process.env.frontend_url || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

        // Email content
        const mailOptions = {
            from: process.env.gmail_email,
            to: user.email,
            subject: 'Password Reset Request',
            html: `
                <h2>Password Reset Request</h2>
                <p>Hi ${user.name},</p>
                <p>You have requested to reset your password. Please click the link below to reset your password:</p>
                <p>
                    <a href="${resetLink}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                        Reset Password
                    </a>
                </p>
                <p>Or copy this link: ${resetLink}</p>
                <p>This link will expire in 1 hour.</p>
                <p>If you did not request this, please ignore this email.</p>
                <br>
                <p>Best regards,<br>Your Application Team</p>
            `
        };

        // Send email
        await transporter.sendMail(mailOptions);

        return response.send({
            _status: true,
            _message: 'Password reset link has been sent to your email !!'
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        return response.send({
            _status: false,
            _message: 'Something went wrong !!'
        });
    }
}

exports.resetPassword = async (request, response) => {

    try {
        // Check if token and new password are provided
        if (!request.body.token) {
            return response.send({
                _status: false,
                _message: 'Reset token is required !!'
            });
        }

        if (!request.body.new_password) {
            return response.send({
                _status: false,
                _message: 'New password is required !!'
            });
        }

        if (!request.body.confirm_password) {
            return response.send({
                _status: false,
                _message: 'Confirm password is required !!'
            });
        }

        // Check if passwords match
        if (request.body.new_password !== request.body.confirm_password) {
            return response.send({
                _status: false,
                _message: 'Passwords do not match !!'
            });
        }

        // Find user with valid reset token
        var user = await userModel.findOne({
            reset_token: request.body.token,
            role_type: 'User',
            deleted_at: null,
            reset_token_expiry: { $gt: new Date() } // Token must not be expired
        });

        if (!user) {
            return response.send({
                _status: false,
                _message: 'Invalid or expired reset token !!'
            });
        }

        // Verify the token
        try {
            jwt.verify(request.body.token, process.env.secret_key);
        } catch (error) {
            return response.send({
                _status: false,
                _message: 'Invalid or expired reset token !!'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(request.body.new_password, saltRounds);

        // Update password and clear reset token
        var updatedUser = await userModel.findByIdAndUpdate(
            user._id,
            {
                password: hashedPassword,
                reset_token: null,
                reset_token_expiry: null,
                updated_at: new Date()
            },
            { new: true }
        );

        return response.send({
            _status: true,
            _message: 'Password has been reset successfully !!',
            _data: updatedUser
        });

    } catch (error) {
        console.error('Reset password error:', error);
        return response.send({
            _status: false,
            _message: 'Something went wrong !!'
        });
    }
}