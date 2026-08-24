const contactModel = require('../../models/contact');

// Admin panel calls this API to show website contact enquiries.
exports.view = async (request, response) => {
    try {
        const limit = Math.max(Number(request.body.limit) || 15, 1);
        const page = Math.max(Number(request.body.page) || 1, 1);
        const skip = (page - 1) * limit;
        const filter = { deleted_at: null };

        ['name', 'email', 'mobile_number', 'subject', 'message'].forEach((field) => {
            if (request.body[field]) {
                filter[field] = {
                    $regex: request.body[field],
                    $options: 'i'
                };
            }
        });

        const [totalRecords, contacts] = await Promise.all([
            contactModel.countDocuments(filter),
            contactModel
                .find(filter)
                .sort({ _id: -1 })
                .limit(limit)
                .skip(skip)
        ]);

        return response.send({
            _status: true,
            _message: contacts.length ? 'Record found successfully.' : 'No record found.',
            _paginate: {
                total_records: totalRecords,
                current_page: page,
                total_page: Math.ceil(totalRecords / limit)
            },
            _data: contacts
        });
    } catch (error) {
        console.error('Contact enquiry view error:', error);

        return response.status(500).send({
            _status: false,
            _message: 'Unable to load contact enquiries.',
            _data: []
        });
    }
};

exports.changeStatus = async (request, response) => {
    try {
        const ids = request.body.ids;

        if (!Array.isArray(ids) || !ids.length) {
            return response.status(400).send({
                _status: false,
                _message: 'Please select at least one enquiry.',
                _data: null
            });
        }

        const result = await contactModel.updateMany(
            { _id: { $in: ids }, deleted_at: null },
            [{
                $set: {
                    status: { $not: '$status' },
                    updated_at: new Date()
                }
            }]
        );

        return response.send({
            _status: result.matchedCount > 0,
            _message: result.matchedCount > 0 ? 'Status changed successfully.' : 'No record found.',
            _data: result
        });
    } catch (error) {
        console.error('Contact enquiry status error:', error);

        return response.status(500).send({
            _status: false,
            _message: 'Unable to change status.',
            _data: null
        });
    }
};

exports.destroy = async (request, response) => {
    try {
        const ids = request.body.ids;

        if (!Array.isArray(ids) || !ids.length) {
            return response.status(400).send({
                _status: false,
                _message: 'Please select at least one enquiry.',
                _data: null
            });
        }

        const result = await contactModel.updateMany(
            { _id: { $in: ids }, deleted_at: null },
            {
                $set: {
                    deleted_at: new Date(),
                    updated_at: new Date()
                }
            }
        );

        return response.send({
            _status: result.matchedCount > 0,
            _message: result.matchedCount > 0 ? 'Enquiry deleted successfully.' : 'No record found.',
            _data: result
        });
    } catch (error) {
        console.error('Contact enquiry delete error:', error);

        return response.status(500).send({
            _status: false,
            _message: 'Unable to delete enquiry.',
            _data: null
        });
    }
};
