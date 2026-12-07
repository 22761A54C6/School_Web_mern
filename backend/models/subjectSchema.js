const crypto = require('crypto');
const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: () => crypto.randomUUID(),
        },
        subName: {
            type: String,
            required: true,
        },
        subCode: {
            type: String,
            required: true,
        },
        sessions: {
            type: String,
            required: true,
        },
        sclassName: {
            type: String,
            required: true,
        },
        school: {
            type: String,
            ref: 'school',
        },
        teacher: {
            type: String,
            ref: 'user',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('subject', subjectSchema);
