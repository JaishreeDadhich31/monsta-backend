const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        validate: {
            validator: async function (v) {
                const name = await this.constructor.findOne({
                    name: v,
                    deleted_at: null
                })
                return !name
            },
            message: props => 'The Specificed name is already in use'
        }

    },

    image:{
        type: String,
        default: '',
    },

    order: {
        type: Number,
        required: [true, 'Order is required'],
        min: [0, 'Minium value 0 is required'],
        max: [1000, 'Maximum value  is 1000']
    },

    description:{
        type: String,
        default: '',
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

const whychooseusModel = mongoose.model('whychooseus', schema);

module.exports = whychooseusModel;