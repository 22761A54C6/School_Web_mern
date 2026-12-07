const crypto = require('crypto');
const mongoose = require('mongoose');

const classItemSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => crypto.randomUUID(),
    },
    sclassName: {
        type: String,
        required: true,
    },
});

const schoolSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: () => crypto.randomUUID(),
        },
        schoolId: {
            type: String,
            default: () => crypto.randomUUID(),
            unique: true,
            required: true,
        },
        schoolName: {
            type: String,
            unique: true,
            required: true,
        },
        adminId: {
            type: String,
            ref: 'user',
            required: true,
        },
        roles: {
            admins: [
                {
                    type: String,
                    ref: 'user',
                },
            ],
            teachers: [
                {
                    type: String,
                    ref: 'user',
                },
            ],
            students: [
                {
                    type: String,
                    ref: 'user',
                },
            ],
        },
        classes: [classItemSchema],
    },
    { collection: 'schools', timestamps: true }
);

module.exports = mongoose.model('school', schoolSchema);
