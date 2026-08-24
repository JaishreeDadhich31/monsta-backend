const mongoose = require('mongoose');
const validate = require('../middleware/admin/materialsmiddleware');

const schema = new mongoose.Schema({
        name: {
                type: String,
                required: [true, 'Name is required'],
                match : /^[a-z A-Z]{2,50}$/ ,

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
            required : [true , 'Sub category is required'] ,
            ref : 'sub_categories'
        },

        sub_sub_category_id:{
            type : String ,
            required : [true , 'Sub Sub category is required'] ,
            ref : 'sub_sub_categories'
        },

        color_id:{
            type : String ,
            required : [true , 'Color code is required'] ,
            ref : 'colors'
        },

         material_id:{
            type : String ,
            required : [true , 'Parent category is required'] ,
            ref : 'materials'
        },

        actual_price:{
                type: Number,
                required : [true , 'Actual price is required'] ,
        },

        sale_price:{
                type: Number,
                required : [true , 'Sale price is required'] ,
        },

        product_type : {
                type: Number,   // 1 - Featured  2 - New Arrivals 3 - On Sale 
                required : [true , 'Product type is required'] ,
        },

        is_trending : {
                type: Number,   // 1 - Yes  2 - No 
                required : [true , 'Is trending is required'] ,
        },

        is_best_sellings : {
                type: Number,   // 1 - Yes  2 - No  
                required : [true , 'Is best selling is required'] ,
        },

        image: {
                type: String,
                default : ''
        },

        images: {
                type: Array,
                default : []
        },

        short_description : {
                type: String,   
                required : [true , 'Short description is required'] ,
        },

        long_description : {
                type: String,   
                required : [true , 'Long description is required'] ,
        },

        product_code : {
                type: String,   
                required : [true , 'Product code  is required'] ,
        },

        dimension : {
                type: String,   
                required : [true , 'Dimension is required'] ,
        },

        estimate_delivery_days : {
                type: String,   
                required : [true , 'Estimate delivery days is required'] ,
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

const productModel = mongoose.model('products', schema);

module.exports =  productModel;