const crypto = require('crypto');
const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: () => crypto.randomUUID(),
        },
        title: {
            type: String,
            required: true,
        },
        details: {
            type: String,
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        school: {
            type: String,
            ref: 'school',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('notice', noticeSchema);
