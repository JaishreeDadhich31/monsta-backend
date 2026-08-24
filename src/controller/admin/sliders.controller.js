const { default: mongoose } = require("mongoose");
const sliderModel = require("../../models/sliders");


exports.create = async (request, response) => {

    const saveData = request.body;

    if (request.file) {
        saveData.image = request.file.filename;
    }

    sliderModel(saveData).save()

        .then((result) => {

            const data = {
                _status: true,
                _message: "Record Added Successfully.",
                _data: result
            };

            response.send(data);

        })

        .catch((error) => {

            console.log(error);

            var errorMessage = {};

            if (error.errors) {
                for (let key in error.errors) {
                    errorMessage[key] = error.errors[key].message;
                }
            }

            const data = {
                _status: false,
                _message: "Something Went Wrong.",
                _data: null,
                _error: errorMessage
            };

            response.send(data);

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

    }

    filter = {};

    if (andCondition.length > 0) {
        filter.$and = andCondition;
    }

    if (orCondition.length > 0) {
        filter.$or = orCondition;
    }

    console.log(filter);


    var totalRecords = await sliderModel.find(filter).countDocuments();

    sliderModel.find(filter)
        .select("name image order status")
        .sort(sorting)
        .limit(limit)
        .skip(skip)

        .then((result) => {

            if (result.length > 0) {
                const data = {
                    _status: true,
                    _message: 'Record Found Succesfully.',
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

    sliderModel.findOne({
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

    sliderModel.updateOne(
        {
            _id: request.params.id
        },
        {
            $set: saveData
        }
    )
        .then((result) => {

            if (result.matchedCount > 0) {

                const data = {
                    _status: true,
                    _message: "Record Updated Successfully.",
                    _data: result
                };

                response.send(data);

            } else {

                const data = {
                    _status: false,
                    _message: "No record found.",
                    _data: result
                };

                response.send(data);

            }

        })
        .catch((error) => {

            console.log(error);

            var errorMessage = {};

            if (error.errors) {
                for (let key in error.errors) {
                    errorMessage[key] = error.errors[key].message;
                }
            }

            const data = {
                _status: false,
                _message: "Something Went Wrong.",
                _data: null,
                _error: errorMessage
            };

            response.send(data);

        });

}

exports.changeStatus = async (request, response) => {

    sliderModel.updateMany(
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

    sliderModel.updateMany(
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

            if (result.matchedcount > 0) {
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