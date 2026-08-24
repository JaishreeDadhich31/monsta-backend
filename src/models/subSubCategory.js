const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({
        name: {
                type: String,
                required: [true, 'Name is required'],
                match: [
                        /^[a-zA-Z0-9][a-zA-Z0-9 &/,'().-]{1,99}$/,
                        'Name must be 2–100 characters and may contain letters, numbers, spaces, &, /, comma, apostrophe, brackets, dots, and hyphens'
                ],

        },

        slug: {
                type: String,
                required: [true, 'Slug is required'],
                validate : {
                        validator : async function (v) {
                                const slug = await this.constructor.findOne({slug : v,deleted_at : null})
                                return !slug
                        },
                        message: props => 'The Specificed slug is already in use' 
                }

        },

        parent_category_id:{
            type : String ,
            required : [true , 'Parent category is required'] ,
            ref : 'categories'
        },

        sub_category_id:{
            type : String ,
            required : [true , 'sub category is required'] ,
            ref : 'sub_categories'
        },

        image: {
                type: String,
                default : ''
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

const subSubCategoryModel = mongoose.model('sub_sub_categories', schema);

module.exports = subSubCategoryModel;
