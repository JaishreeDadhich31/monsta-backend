const contactModel = require('../../models/contact');

const sendValidationError = (response, error) => {
    const errors = {};

    for (const key in error.errors) {
        errors[key] = error.errors[key].message;
    }

    return response.status(400).send({
        _status: false,
        _message: 'Please correct the required fields.',
        _data: null,
        _error: errors
    });
};

// Website Contact Us form calls this API to save an enquiry.
exports.create = async (request, response) => {
    try {
        const contact = await contactModel.create({
            name: request.body.name,
            email: request.body.email,
            mobile_number: request.body.mobile_number,
            subject: request.body.subject,
            message: request.body.message
        });

        return response.status(201).send({
            _status: true,
            _message: 'Your enquiry has been sent successfully.',
            _data: contact
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return sendValidationError(response, error);
        }

        console.error('Contact enquiry create error:', error);

        return response.status(500).send({
            _status: false,
            _message: 'Unable to send your enquiry right now.',
            _data: null
        });
    }
};
