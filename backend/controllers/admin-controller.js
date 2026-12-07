const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { User, Admin } = require('../models/userSchema.js');
const School = require('../models/schoolSchema.js');
const Subject = require('../models/subjectSchema.js');
const Notice = require('../models/noticeSchema.js');
const Complain = require('../models/complainSchema.js');

const adminRegister = async (req, res) => {
    try {
        const schoolUuid = crypto.randomUUID();
        const admin = new Admin({
            ...req.body,
            schoolId: schoolUuid,
        });

        const existingAdminByEmail = await User.findOne({ email: req.body.email });
        const existingSchool =
            (await Admin.findOne({ schoolName: req.body.schoolName })) ||
            (await School.findOne({ schoolName: req.body.schoolName }));

        if (existingAdminByEmail) {
            res.send({ message: 'Email already exists' });
        }
        else if (existingSchool) {
            res.send({ message: 'School name already exists' });
        }
        else {
            let result = await admin.save();
            try {
                const school = new School({
                    _id: schoolUuid,
                    schoolId: schoolUuid,
                    schoolName: req.body.schoolName,
                    adminId: result._id,
                    roles: {
                        admins: [result._id],
                        teachers: [],
                        students: [],
                    },
                });
                const savedSchool = await school.save();
                result.school = savedSchool._id;
                result = await result.save();
            } catch (schoolErr) {
                await Admin.findByIdAndDelete(result._id);
                throw schoolErr;
            }
            result.password = undefined;
            res.send(result);
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const adminLogIn = async (req, res) => {
    try {
        if (req.body.email && req.body.password) {
            let admin = await Admin.findOne({ email: req.body.email });
            if (admin) {
                const selectedSchool = req.body.schoolId || req.body.school;
                if (
                    selectedSchool &&
                    String(admin.school) !== String(selectedSchool) &&
                    String(admin.schoolId) !== String(selectedSchool)
                ) {
                    return res.send({ message: "Admin does not belong to the selected school" });
                }
                if (req.body.password === admin.password) {
                    admin.password = undefined;
                    res.send(admin);
                } else {
                    res.send({ message: "Invalid password" });
                }
            } else {
                res.send({ message: "User not found" });
            }
        } else {
            res.send({ message: "Email and password are required" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getAdminDetail = async (req, res) => {
    try {
        let admin = await Admin.findById(req.params.id);
        if (admin) {
            admin.password = undefined;
            res.send(admin);
        }
        else {
            res.send({ message: "No admin found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
}

module.exports = { adminRegister, adminLogIn, getAdminDetail };
