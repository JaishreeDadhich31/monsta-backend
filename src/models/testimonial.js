const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required']
    },


    image: {
        type: String,
        default: '',
    },

    desgination: {
        type: String,
        required: [true, 'Designation is Required'],
        match: /^[a-zA-Z ]+$/,
    },

    message: {
        type: String,
        required: [true, 'Message is Required'],
        match: /^[a-zA-Z0-9.,'!?\- ]+$/
    },

   

    rating: {
        type: Number,
        required: [true, 'Rating is required'],
        min: [1, 'Minimum rating is 1'],
        max: [5, 'Maximum rating is 5']
    },

    status: {
        type: Boolean,
        default: true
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
    }
});

const testimonialModel = mongoose.model('testimonials', schema);

module.exports = testimonialModel;
