const { default: mongoose } = require("mongoose");
const categoryModel = require("../../models/category");
const slugify = require('slugify');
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

exports.create = async (request, response) => {

    var saveData = {}

    // for single image upload
    console.log(request.file)

    // // for multiple image upload
    // console.log(request.files)


    if(request.body){
         saveData = request.body;
    }

    if(request.file){
        saveData.image = request.file.filename ;
    }
    
    if (request.body) {
        if (request.body.slug == undefined || request.body.slug == '') {
            var slug = slugify(request.body.name, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(categoryModel, slug);
        }
        else {
            var slug = slugify(request.body.slug, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(categoryModel, slug);
        }
    }


    categoryModel(saveData).save()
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
                _error: error.message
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
            var nameRegex = new RegExp("^" + request.body.name , 'i');
            andCondition.push({ name: nameRegex })
        }

        if (request.body.order != undefined && request.body.order != '') {
            andCondition.push({ order: request.body.order })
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


    var totalRecords = await categoryModel.find(filter).countDocuments();

    categoryModel.find(filter).select("name order slug image status").sort(sorting).limit(limit).skip(skip)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _image_path : `${process.env.image_url}categories`,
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

    categoryModel.findOne({
        _id: request.params.id,
        deleted_at: null
    })

        .then((result) => {

            if (result) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _image_path : `${process.env.image_url}categories`,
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

    if(request.file){
        saveData.image = request.file.filename ;
    }
    

    var getDetails = await categoryModel.findOne({ _id: request.params.id });

    if (getDetails.name != request.body.name) {
        if (request.body.slug == undefined || request.body.slug == '') {
            var slug = slugify(request.body.name, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(categoryModel, slug);
        }
        else {
            var slug = slugify(request.body.slug, {
                lower: true,
                strict: true,
            })
            saveData.slug = await generateUniqueSlug(categoryModel, slug);
        }
    }

    saveData.update_at = Date.now()

    categoryModel.updateOne(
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

exports.changeStatus = async (request, response) => {

    categoryModel.updateMany(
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

    categoryModel.updateMany(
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