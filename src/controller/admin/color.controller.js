const { default: mongoose } = require("mongoose");
const colorModel = require("../../models/color")


exports.create = async (request, response) => {

    const saveData = request.body;

    colorModel(saveData).save()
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
            var nameRegex = new RegExp( "^"  + request.body.name , 'i');
            andCondition.push({ name:  nameRegex})
        }

        if (request.body.color_code != undefined && request.body.color_code != '') {
             var colorCodeRegex = new RegExp( "^"  + request.body.color_code , 'i');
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


    var totalRecords = await colorModel.find(filter).countDocuments();

    colorModel.find(filter).select("name order status color_code").sort(sorting).limit(limit).skip(skip)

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

    colorModel.findOne({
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

    // console.log(request.body)

    const saveData = request.body;
    saveData.update_at = Date.now()

    colorModel.updateOne(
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

    colorModel.updateMany(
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

    colorModel.updateMany(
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