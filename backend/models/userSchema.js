const crypto = require('crypto');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: () => crypto.randomUUID(),
        },
        name: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ['Admin', 'Student', 'Teacher'],
            required: true,
        },
        school: {
            type: String,
            ref: 'school',
        },
        schoolId: {
            type: String,
        },
    },
    { discriminatorKey: 'role', collection: 'users', timestamps: true }
);

userSchema.index(
    { email: 1 },
    { unique: true, partialFilterExpression: { email: { $type: 'string' } } }
);
userSchema.index(
    { schoolName: 1 },
    { unique: true, partialFilterExpression: { schoolName: { $type: 'string' } } }
);

const User = mongoose.model('user', userSchema);

const Admin = User.discriminator(
    'Admin',
    new mongoose.Schema({
        email: {
            type: String,
            required: true,
        },
        schoolName: {
            type: String,
            required: true,
        },
    })
);

const Student = User.discriminator(
    'Student',
    new mongoose.Schema({
        rollNum: {
            type: Number,
            required: true,
        },
        sclassName: {
            type: String,
            required: true,
        },
        examResult: [
            {
                subName: {
                    type: String,
                    ref: 'subject',
                },
                marksObtained: {
                    type: Number,
                    default: 0,
                },
            },
        ],
        attendance: [
            {
                date: {
                    type: Date,
                    required: true,
                },
                status: {
                    type: String,
                    enum: ['Present', 'Absent'],
                    required: true,
                },
                subName: {
                    type: String,
                    ref: 'subject',
                    required: true,
                },
            },
        ],
    })
);

const Teacher = User.discriminator(
    'Teacher',
    new mongoose.Schema({
        email: {
            type: String,
            required: true,
        },
        teachSubject: {
            type: String,
            ref: 'subject',
        },
        teachSclass: {
            type: String,
            required: true,
        },
        attendance: [
            {
                date: {
                    type: Date,
                    required: true,
                },
                presentCount: {
                    type: String,
                },
                absentCount: {
                    type: String,
                },
            },
        ],
    })
);

module.exports = { User, Admin, Student, Teacher };
