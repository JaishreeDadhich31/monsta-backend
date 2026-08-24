const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },

    mobile_number: {
        type: String,
        required: [true, 'Mobile number is required'],
        trim: true
    },

    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true
    },

    message: {
        type: String,
        required: [true, 'Message is required'],
        trim: true
    },

    status: {
        type: Boolean,
        default: true
    },

    created_at: {
        type: Date,
        default: Date.now
    },

    updated_at: {
        type: Date,
        default: Date.now
    },

    deleted_at: {
        type: Date,
        default: null
    }
});

const contactModel = mongoose.model('contacts', contactSchema);

module.exports = contactModel;
