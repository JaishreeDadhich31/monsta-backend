const { default: mongoose } = require("mongoose");
const slugify = require('slugify');
const faqModel = require("../../models/faq");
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

    let saveData = {};

    if (request.body) {
        saveData = request.body;
    }

    if (request.file) {
        saveData.image = request.file.filename;
    }

    faqModel(saveData)
        .save()
        .then((result) => {
            response.send({
                _status: true,
                _message: "FAQ Added Successfully.",
                _data: result
            });
        })
        .catch((error) => {

            console.log(error);

            let errorMessage = {};

            if (error.errors) {
                for (let key in error.errors) {
                    errorMessage[key] = error.errors[key].message;
                }
            }

            response.send({
                _status: false,
                _message: "Something Went Wrong.",
                _data: null,
                _error: errorMessage
            });
        });

};

exports.view = async (request, response) => {

    let sorting = {
        _id: "desc"
    };

    let limit = 15;
    let page = 1;
    let skip = 0;

    if (request.body?.limit) {
        limit = Number(request.body.limit);
    }

    if (request.body?.page) {
        page = Number(request.body.page);
        skip = (page - 1) * limit;
    }

    let filter = {
        deleted_at: null
    };

    if (request.body?.question) {
        filter.question = {
            $regex: request.body.question,
            $options: "i"
        };
    }

    if (request.body?.answer) {
        filter.answer = {
            $regex: request.body.answer,
            $options: "i"
        };
    }

    if (request.body.order != undefined && request.body.order != "") {
        andCondition.push({
            order: Number(request.body.order)
        });
    }

    try {

        const totalRecords = await faqModel.countDocuments(filter);

        const result = await faqModel.find(filter)
            .select("question answer order status")
            .sort(sorting)
            .limit(limit)
            .skip(skip);

        response.send({
            _status: true,
            _message: "Record Found Successfully.",
            _paginate: {
                total_records: totalRecords,
                current_page: page,
                total_page: Math.ceil(totalRecords / limit)
            },
            _data: result
        });

    } catch (error) {

        console.log(error);

        response.send({
            _status: false,
            _message: "Something Went Wrong.",
            _data: []
        });

    }

};

exports.details = async (request, response) => {

    try {

        const result = await faqModel.findOne({
            _id: request.params.id,
            deleted_at: null
        });

        if (result) {
            response.send({
                _status: true,
                _message: "Record Found Successfully.",
                _data: result
            });
        } else {
            response.send({
                _status: false,
                _message: "No record found.",
                _data: null
            });
        }

    } catch (error) {

        console.log(error);

        response.send({
            _status: false,
            _message: "Something Went Wrong.",
            _data: null
        });

    }

};

exports.update = async (request, response) => {

    try {

        const saveData = {
            question: request.body.question,
            answer: request.body.answer,
            order: request.body.order,
            update_at: Date.now()
        };

        const result = await faqModel.updateOne(
            {
                _id: request.params.id,
                deleted_at: null
            },
            {
                $set: saveData
            }
        );

        if (result.matchedCount > 0) {

            response.send({
                _status: true,
                _message: "FAQ Updated Successfully.",
                _data: result
            });

        } else {

            response.send({
                _status: false,
                _message: "No record found.",
                _data: null
            });

        }

    } catch (error) {

        console.log(error);

        let errorMessage = {};

        if (error.errors) {
            for (let key in error.errors) {
                errorMessage[key] = error.errors[key].message;
            }
        }

        response.send({
            _status: false,
            _message: "Something Went Wrong.",
            _data: null,
            _error: errorMessage
        });

    }

};

exports.changeStatus = async (request, response) => {
    try {

        const ids = request.body.ids;

        if (!ids || ids.length === 0) {
            return response.send({
                _status: false,
                _message: "No record selected.",
                _data: null
            });
        }

        const records = await faqModel.find({
            _id: { $in: ids }
        });

        for (const item of records) {
            await faqModel.updateOne(
                { _id: item._id },
                {
                    $set: {
                        status: !item.status,
                        update_at: new Date()
                    }
                }
            );
        }

        response.send({
            _status: true,
            _message: "Status Changed Successfully.",
            _data: null
        });

    } catch (error) {

        console.error(error);

        response.send({
            _status: false,
            _message: error.message,
            _data: null
        });
    }
};

exports.destroy = async (request, response) => {

    try {

        const result = await faqModel.updateMany(
            {
                _id: { $in: request.body.ids }
            },
            {
                $set: {
                    deleted_at: new Date()
                }
            }
        );

        if (result.matchedCount > 0) {

            response.send({
                _status: true,
                _message: "FAQ Deleted Successfully.",
                _data: result
            });

        } else {

            response.send({
                _status: false,
                _message: "No record found.",
                _data: null
            });

        }

    } catch (error) {

        console.log(error);

        let errorMessage = {};

        if (error.errors) {
            for (let key in error.errors) {
                errorMessage[key] = error.errors[key].message;
            }
        }

        response.send({
            _status: false,
            _message: "Something Went Wrong.",
            _data: null,
            _error: errorMessage
        });

    }

}