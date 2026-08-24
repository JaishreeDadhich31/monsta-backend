const { default: mongoose } = require("mongoose");
const testimonialModel = require("../../models/testimonial");


exports.create = async (request, response) => {
    console.log(request.file);
    const saveData = request.body;

    if (request.file) {
        saveData.image = request.file.filename;
    }

    testimonialModel(saveData).save()
        .then((result) => {
            response.send({
                _status: true,
                _message: "Record Added Successfully.",
                _data: result
            });
        })
        .catch((error) => {
            response.send({
                _status: false,
                _message: "Something Went Wrong.",
                _data: null,
                _error: error.message
            });
        });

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


        if (request.body.page != undefined && request.body.page != '') {
            page = request.body.page
            skip = (page - 1) * limit;
        }

    }


    var andCondition = [{
        deleted_at: null,
    }];

    var orCondition = [];

    if (request.body) {
        if (request.body.name != undefined && request.body.name != '') {
            var nameRegex = new RegExp("^" + request.body.name, 'i');
            andCondition.push({ name: nameRegex })
        }

        if (request.body.color_code != undefined && request.body.color_code != '') {
            var colorCodeRegex = new RegExp("^" + request.body.color_code, 'i');
            andCondition.push({ color_code: colorCodeRegex })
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


    var totalRecords = await testimonialModel.find(filter).countDocuments();

    testimonialModel.find(filter).select("name message rating image desgination order status").sort(sorting).limit(limit).skip(skip)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
                    _image_path: `${process.env.image_url}testimonial`,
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

    testimonialModel.findOne({
        _id: request.params.id,
        deleted_at: null
    })

        .then((result) => {

            if (result) {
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

exports.update = async (request, response) => {

    const saveData = request.body;
    saveData.update_at = Date.now();

    if (request.file) {
        saveData.image = request.file.filename;
    }

    testimonialModel.updateOne(
        {
            _id: request.params.id
        },
        {
            $set: saveData
        }
    )
        .then((result) => {
            response.send({
                _status: true,
                _message: "Record Updated Successfully.",
                _data: result
            });
        })
        .catch((error) => {
            response.send({
                _status: false,
                _message: "Something Went Wrong.",
                _data: null,
                _error: error.message
            });
        });

}

exports.changeStatus = async (request, response) => {

    testimonialModel.updateMany(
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

    try {

        const result = await testimonialModel.updateMany(
            {
                _id: {
                    $in: request.body.ids
                }
            },
            {
                $set: {
                    deleted_at: Date.now()
                }
            }
        );


        if (result.matchedCount > 0) {

            response.send({
                _status: true,
                _message: "Record deleted Successfully.",
                _data: result
            });

        } else {

            response.send({
                _status: false,
                _message: "No record found.",
                _data: result
            });

        }


    } catch (error) {

        console.log(error);

        response.send({
            _status: false,
            _message: "Something Went Wrong.",
            _data: null,
            _error: error.message
        });

    }

}