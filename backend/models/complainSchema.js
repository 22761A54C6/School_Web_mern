const crypto = require('crypto');
const mongoose = require('mongoose');

const complainSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: () => crypto.randomUUID(),
        },
        user: {
            type: String,
            ref: 'user',
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        complaint: {
            type: String,
            required: true,
        },
        school: {
            type: String,
            ref: 'school',
            required: true,
        },
        schoolId: {
            type: String,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('complain', complainSchema);
