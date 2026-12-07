const { Student, Teacher } = require('../models/userSchema.js');
const Subject = require('../models/subjectSchema.js');
const School = require('../models/schoolSchema.js');
const { resolveSchool } = require('../utils/schoolHelper.js');

const sclassCreate = async (req, res) => {
    try {
        const school = await resolveSchool(req.body.adminID || req.body.school || req.body.schoolId);
        if (!school) {
            return res.status(404).send({ message: 'School not found' });
        }

        const existingClass = school.classes.find(
            (cls) => cls.sclassName === req.body.sclassName
        );
        if (existingClass) {
            return res.send({ message: 'Sorry this class name already exists' });
        }

        const updatedSchool = await School.findByIdAndUpdate(
            school._id,
            { $push: { classes: { sclassName: req.body.sclassName } } },
            { new: true }
        );

        const createdClass = updatedSchool.classes[updatedSchool.classes.length - 1];
        res.send({
            _id: createdClass._id,
            sclassName: createdClass.sclassName,
            school: updatedSchool._id,
        });
    } catch (err) {
        res.status(500).json(err);
    }
};

const sclassList = async (req, res) => {
    try {
        const school = await resolveSchool(req.params.id);
        if (school && school.classes.length > 0) {
            const formatted = school.classes.map((cls) => ({
                _id: cls._id,
                sclassName: cls.sclassName,
                school: school._id,
            }));
            res.send(formatted);
        } else {
            res.send({ message: 'No sclasses found' });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getSclassDetail = async (req, res) => {
    try {
        const schoolDoc = await School.findOne(
            { 'classes._id': req.params.id },
            'schoolName schoolId classes'
        );
        if (schoolDoc) {
            const cls = schoolDoc.classes.find((c) => String(c._id) === String(req.params.id));
            return res.send({
                _id: cls._id,
                sclassName: cls.sclassName,
                school: {
                    _id: schoolDoc._id,
                    schoolName: schoolDoc.schoolName,
                    schoolId: schoolDoc.schoolId,
                },
            });
        }

        res.send({ message: 'No class found' });
    } catch (err) {
        res.status(500).json(err);
    }
};

const getSclassStudents = async (req, res) => {
    try {
        let students = await Student.find({ sclassName: req.params.id });
        if (students.length > 0) {
            let modifiedStudents = students.map((student) => {
                return { ...student._doc, password: undefined };
            });
            res.send(modifiedStudents);
        } else {
            res.send({ message: 'No students found' });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const deleteSclass = async (req, res) => {
    try {
        const schoolDoc = await School.findOne({ 'classes._id': req.params.id });
        if (!schoolDoc) {
            return res.send({ message: 'Class not found' });
        }
        const targetClass = schoolDoc.classes.find((c) => String(c._id) === String(req.params.id));

        const studentsToDelete = await Student.find({ sclassName: req.params.id }, '_id');
        const teachersToDelete = await Teacher.find({ teachSclass: req.params.id }, '_id');
        await Student.deleteMany({ sclassName: req.params.id });
        await Subject.deleteMany({ sclassName: req.params.id });
        await Teacher.deleteMany({ teachSclass: req.params.id });

        await School.findByIdAndUpdate(schoolDoc._id, {
            $pull: {
                classes: { _id: req.params.id },
                'roles.students': { $in: studentsToDelete.map((s) => s._id) },
                'roles.teachers': { $in: teachersToDelete.map((t) => t._id) },
            },
        });

        res.send({
            _id: targetClass._id,
            sclassName: targetClass.sclassName,
            school: schoolDoc._id,
        });
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteSclasses = async (req, res) => {
    try {
        const school = await resolveSchool(req.params.id);
        if (!school || school.classes.length === 0) {
            return res.send({ message: 'No classes found to delete' });
        }

        const deletedCount = school.classes.length;
        await Student.deleteMany({ school: school._id });
        await Subject.deleteMany({ school: school._id });
        await Teacher.deleteMany({ school: school._id });
        await School.findByIdAndUpdate(school._id, {
            $set: { classes: [], 'roles.students': [], 'roles.teachers': [] },
        });

        res.send({ deletedCount });
    } catch (error) {
        res.status(500).json(error);
    }
};

module.exports = { sclassCreate, sclassList, deleteSclass, deleteSclasses, getSclassDetail, getSclassStudents };
