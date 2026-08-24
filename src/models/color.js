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

    color_code: {
        type: String,
        required: [true, 'Color code is required'],
        validate: {
            validator: async function (v) {
                const name = await this.constructor.findOne({
                    color_code: v,
                    deleted_at: null
                })
                return !name
            },
            message: props => 'The Specificed color code is already in use'
        }
    },

    order: {
        type: Number,
        required: [true, 'Order is required'],
        min: [0, 'Minium value 0 is required'],
        max: [1000, 'Maximum value  is 1000']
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

const colorModel = mongoose.model('colors', schema);

module.exports = colorModel;