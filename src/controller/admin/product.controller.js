const { default: mongoose } = require("mongoose");
const categoryModel = require("../../models/category");
const slugify = require('slugify');
const subCategoryModel = require("../../models/subCategory");
const materialModel = require("../../models/material");
const colorModel = require("../../models/color");
const productModel = require("../../models/product");
const subSubCategoryModel = require("../../models/subSubCategory");
require('dotenv').config()

const generateUniqueSlug = async (Model, baseSlug) => {
    let slug = baseSlug;
    let count = 0;

    // Loop to find unique slug
    while (await Model.findOne({ slug })) {
        count++;
        slug = `${baseSlug}-${count}`;
    }

    return slug;
};

exports.parentCategory = async (request, response) => {

    var sorting = {
        _id: 'desc'
    }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.status != undefined && request.body.status != '') {
            orCondition.push({ status: request.body.status })
        }

        if (request.body.id != undefined && request.body.id != '') {
            orCondition.push({ _id: request.body.id })
        }

    }

    filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    categoryModel.find(filter).select("name").sort(sorting)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })
}

exports.subCategory = async (request, response) => {

    var sorting = {
        _id: 'desc'
    }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.status != undefined && request.body.status != '') {
            orCondition.push({ status: request.body.status })
        }

        if (request.body.parent_category_id != undefined && request.body.parent_category_id != '') {
            andCondition.push({ parent_category_id: request.body.parent_category_id })
        }

        if (request.body.id != undefined && request.body.id != '') {
            orCondition.push({ _id: request.body.id })
        }

    }

    filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    subCategoryModel.find(filter).select("name").sort(sorting)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })
}

exports.subSubCategory = async (request, response) => {

    var sorting = {
        _id: 'desc'
    }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.status != undefined && request.body.status != '') {
            orCondition.push({ status: request.body.status })
        }

        if (request.body.parent_category_id != undefined && request.body.parent_category_id != '') {
            andCondition.push({ parent_category_id: request.body.parent_category_id })
        }

        if (request.body.sub_category_id != undefined && request.body.sub_category_id != '') {
            andCondition.push({ sub_category_id: request.body.sub_category_id })
        }

        if (request.body.id != undefined && request.body.id != '') {
            orCondition.push({ _id: request.body.id })
        }

    }

    filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    subSubCategoryModel.find(filter).select("name").sort(sorting)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })
}

exports.materials = async (request, response) => {

    var sorting = {
        _id: 'desc'
    }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.status != undefined && request.body.status != '') {
            orCondition.push({ status: request.body.status })
        }

        if (request.body.id != undefined && request.body.id != '') {
            orCondition.push({ _id: request.body.id })
        }

    }

    filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    materialModel.find(filter).select("name").sort(sorting)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })
}

exports.colors = async (request, response) => {

    var sorting = {
        _id: 'desc'
    }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.status != undefined && request.body.status != '') {
            orCondition.push({ status: request.body.status })
        }

        if (request.body.id != undefined && request.body.id != '') {
            orCondition.push({ _id: request.body.id })
        }

    }

    filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    colorModel.find(filter).select("name").sort(sorting)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })
}

exports.create = async (request, response) => {

    var saveData = {}

    // for single image upload
    //  console.log(request.file)

    //  for multiple image upload
    // console.log(request.files)


    if (request.body) {
        saveData = request.body;
    }

    if (request.files) {

        if (request.files.image != undefined) {
            saveData.image = request.files.image[0].filename;
        }

        if (request.files.images != undefined) {

            var images = [];

            request.files.images.forEach((v) => {
                images.push(v.filename)
            })
            saveData.images = images;
        }

        // saveData.image = request.file.filename ;
    }

    if (request.body) {
        if (request.body.slug == undefined || request.body.slug == '') {
            var slug = slugify(request.body.name, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(productModel, slug);
        }
        else {
            var slug = slugify(request.body.slug, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(productModel, slug);
        }
    }


    productModel(saveData).save()
        .then((result) => {
            const data = {
                _status: true,
                _message: 'Record Found Succesfully.',
                _data: result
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
}

exports.view = async (request, response) => {

    // var filter ={
    //     deleted_at: null,
    //     // status : true                  for website api 
    // }

    var sorting = {
        _id: 'desc'
    }


    // if(request.body){
    //     if(request.body.sorting == 1){
    //         sorting ={
    //             name : 'asc',
    //             _id : 'desc'
    //         }
    //     }
    //     else if(request.body.sorting == 2){
    //         sorting ={
    //             name : 'desc',
    //             _id : 'desc'
    //         }
    //     }
    // } 

    var limit = 15;

    var skip = 0;

    var page = 1;

    if (request.body) {
        if (request.body.limit != undefined && request.body.limit != '') {
            limit = request.body.limit
        }

        // if(request.body.skip != undefined && request.body.skip != ''){
        //     skip = request.body.skip
        // }

        if (request.body.page != undefined && request.body.page != '') {
            page = request.body.page
            skip = (page - 1) * limit;
        }

        // if(request.body.name != undefined && request.body.name != ''){
        //     filter.name = request.body.name
        // }

        //  if(request.body.order != undefined && request.body.order != ''){
        //     filter.order = {
        //         $gte : request.body.order
        //     }
    }

    // console.log( for_Condition)

    // }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.name != undefined && request.body.name != '') {
            // var nameRegex = new RegExp(request.body.name , 'i');
            andCondition.push({ name: request.body.name })
        }

        if (request.body.parent_category_id != undefined && request.body.parent_category_id != '') {
            andCondition.push({ parent_category_id: request.body.parent_category_id })
        }

        if (request.body.sub_category_id != undefined && request.body.sub_category_id != '') {
            andCondition.push({ sub_category_id: request.body.sub_category_id })
        }

        if (request.body.sub_sub_category_id != undefined && request.body.sub_sub_category_id != '') {
            andCondition.push({ sub_sub_category_id: request.body.sub_sub_category_id })
        }


    }

    let filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    var totalRecords = await productModel.find(filter).countDocuments();

    productModel.find(filter)

        .populate('parent_category_id', 'name')
        .populate('sub_category_id', 'name')
        .populate('sub_sub_category_id', 'name')
        .populate('material_id', 'name')

        .sort(sorting).limit(limit).skip(skip)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _image_path: `${process.env.image_url}products`,
                    _paginate: {
                        total_records: totalRecords,
                        current_page: page,
                        total_page: Math.ceil(totalRecords / limit)
                    },
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            console.log("FULL ERROR => ", error)

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })
}

exports.details = async (request, response) => {

    // materialModel.findById(request.params.id)

    productModel.findOne({
        _id: request.params.id,
        deleted_at: null
    })

        .populate('parent_category_id', 'name')
        .populate('sub_category_id', 'name')
        .populate('sub_sub_category_id', 'name')
        .populate('material_id', 'name')
        .populate('color_id', 'name')

        .then((result) => {

            if (result) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _image_path: `${process.env.image_url}products`,
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: ' No record found.',
                    _data: result
                }
                response.send(data);
            }
        })
        .catch((error) => {

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: [],

            }
            response.send(data);
        })

}

exports.update = async (request, response) => {

    // console.log(request.body)

    const saveData = request.body;

    if (request.files) {

        if (request.files.image != undefined) {
            saveData.image = request.files.image[0].filename;
        }

        if (request.files.images != undefined) {

            var images = [];

            request.files.images.forEach((v) => {
                images.push(v.filename)
            })
            saveData.images = images;
        }

        // saveData.image = request.file.filename ;
    }


    var getDetails = await productModel.findOne({ _id: request.params.id });

    if (getDetails.name != request.body.name) {
        if (request.body.slug == undefined || request.body.slug == '') {
            var slug = slugify(request.body.name, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(productModel, slug);
        }
        else {
            var slug = slugify(request.body.slug, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(productModel, slug);
        }
    }

    saveData.updated_at = Date.now()

    productModel.updateOne(
        {
            _id: request.params.id
        }, {
        $set: saveData
    }
    )
        .then((result) => {

            if (result.matchedCount > 0) {
                const data = {
                    _status: true,
                    _message: 'Record updated Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: 'No record found.',
                    _data: result
                }
                response.send(data);
            }

        })
        .catch((error) => {

            var errorMessage = {};
            console.log(error);

            for (key in error.errors) {
                errorMessage[key] = error.errors[key].message

            }

            const data = {
                _status: false,
                _message: 'Something Went Wrong.',
                _data: null,
                _error: error.message
            }
            response.send(data);
        })

}

exports.changeStatus = async (request, response) => {

    console.log(request.body.ids)
    productModel.updateMany(
        {
            _id: request.body.ids

        },
        [
            {
                $set: {
                    status: { $not: "$status" },
                    update_at: Date.now()
                }
            }
        ],
        {
            updatePipeline: true
        }

    )
        .then((result) => {

            if (result.matchedCount > 0) {
                const data = {
                    _status: true,
                    _message: 'Change status Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: 'No record found.',
                    _data: result
                }
                response.send(data);
            }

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
                _error: error.message
            }
            response.send(data);
        })

}

exports.destroy = async (request, response) => {

    productModel.updateMany(
        {
            _id: request.body.ids
        },
        {
            $set: {
                deleted_at: Date.now()
            }
        }
    )
        .then((result) => {

            if (result.matchedCount > 0) {
                const data = {
                    _status: true,
                    _message: 'Record deleted Succesfully.',
                    _data: result
                }
                response.send(data);
            }
            else {
                const data = {
                    _status: false,
                    _message: 'No record found.',
                    _data: result
                }
                response.send(data);
            }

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
                _error: error.message
            }
            response.send(data);
        })

}