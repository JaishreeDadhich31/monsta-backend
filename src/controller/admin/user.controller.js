const userModel = require('../../models/user');

// Admin panel: registered customer/users ki list.
exports.view = async (request, response) => {
    try {
        const limit = Number(request.body.limit) || 15;
        const page = Number(request.body.page) || 1;
        const skip = (page - 1) * limit;

        const filter = {
            role_type: 'User',
            deleted_at: null
        };

        // Name ya email se optional search.
        if (request.body.name) {
            filter.name = new RegExp(request.body.name, 'i');
        }

        if (request.body.email) {
            filter.email = new RegExp(request.body.email, 'i');
        }

        const totalRecords = await userModel.countDocuments(filter);
        const users = await userModel
            .find(filter)
            .select('name email image mobile_number gender address status created_at')
            .sort({ _id: -1 })
            .limit(limit)
            .skip(skip);

        return response.send({
            _status: true,
            _message: users.length ? 'Users fetched successfully.' : 'No users found.',
            _paginate: {
                total_records: totalRecords,
                current_page: page,
                total_page: Math.ceil(totalRecords / limit) || 1
            },
            _data: users
        });
    } catch (error) {
        return response.status(500).send({
            _status: false,
            _message: 'Something went wrong.',
            _data: [],
            _error: error.message
        });
    }
};

// Selected users ka active/inactive status toggle karta hai.
exports.changeStatus = async (request, response) => {
    try {
        const ids = request.body.ids;
        if (!Array.isArray(ids) || ids.length === 0) {
            return response.send({ _status: false, _message: 'Select at least one user.' });
        }

        const result = await userModel.updateMany(
            { _id: { $in: ids }, role_type: 'User', deleted_at: null },
            [{ $set: { status: { $not: '$status' }, update_at: new Date() } }],
            // Array update MongoDB pipeline hota hai; Mongoose ko explicitly allow karna padta hai.
            { updatePipeline: true }
        );

        return response.send({
            _status: result.matchedCount > 0,
            _message: result.matchedCount > 0 ? 'User status changed successfully.' : 'No user found.',
            _data: result
        });
    } catch (error) {
        return response.status(500).send({ _status: false, _message: 'Something went wrong.', _error: error.message });
    }
};

// Soft delete: data database mein rehta hai, bas listing se hide hota hai.
exports.destroy = async (request, response) => {
    try {
        const ids = request.body.ids;
        if (!Array.isArray(ids) || ids.length === 0) {
            return response.send({ _status: false, _message: 'Select at least one user.' });
        }

        const result = await userModel.updateMany(
            { _id: { $in: ids }, role_type: 'User', deleted_at: null },
            { $set: { deleted_at: new Date(), update_at: new Date() } }
        );

        return response.send({
            _status: result.matchedCount > 0,
            _message: result.matchedCount > 0 ? 'User deleted successfully.' : 'No user found.',
            _data: result
        });
    } catch (error) {
        return response.status(500).send({ _status: false, _message: 'Something went wrong.', _error: error.message });
    }
};
