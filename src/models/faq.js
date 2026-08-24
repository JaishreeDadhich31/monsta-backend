const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({
        question: {
                type: String,
                required: [true, 'Question is required']

        },

        answer: {
                type: String,
                required: [true, 'Answer is required']

        },


        order: {
                type: Number,
                required: [true, 'Order is required'],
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
        }
});

const faqModel = mongoose.model('faqs', schema);

module.exports = faqModel;
