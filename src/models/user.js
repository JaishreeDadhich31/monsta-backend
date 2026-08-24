const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({
        name: {
                type: String,
                required: [true, 'Name is required'],
                match : /^[a-z A-Z]{2,15}$/
        },

        email: {
                type: String,
                required: [true, 'Email is required'],
                validate : {
                        validator : async function (v) {
                                const email = await this.constructor.findOne({email : v,deleted_at : null , role_type : 'User'})
                                return !email
                        },
                        message: props => 'The Specificed email is already in use' 
                }

        },

        image: {
                type: String,
                default : ''
        },

        mobile_number: {
                type: Number,
                default : '', 
                match : /^[0-9]{8,15}$/
        },

        password: {
                type: String,
                required: [true, 'Password is required'],
        },

        gender: {
                type: String,
                default : '',
                enum : ['' , 'Male' , 'Female']
        },

        address: {
                type: String,
                default : '',
        },

        
        role_type: {
                type: String,
                required: [true, 'Role Type is required'],
                enum : [ 'User' , 'Admin']
        },

        order: {
                type: Number,
                min: [0, ' Minimum  value required'],
                max: [1000, 'Maximum  value required']
        },

        status: {
                type: Boolean,
                default: 1
        },

        created_at: {
                type: Date,
                default: Date()
        },

        update_at: {
                type: Date,
                default: Date()
        },

        deleted_at: {
                type: Date,
                default: null
        },

        reset_token: {
                type: String,
                default: null
        },

        reset_token_expiry: {
                type: Date,
                default: null
        }
});

const userModel = mongoose.model('users', schema);

module.exports = userModel;