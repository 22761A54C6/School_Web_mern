const School = require('../models/schoolSchema.js');
const { resolveSchool } = require('../utils/schoolHelper.js');

const schoolList = async (req, res) => {
    try {
        const schools = await School.find()
            .populate('adminId', 'name email role')
            .populate('roles.admins', 'name email role')
            .populate('roles.teachers', 'name email role')
            .populate('roles.students', 'name rollNum role');
        if (schools.length > 0) {
            res.send(schools);
        } else {
            res.send({ message: 'No schools found' });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getSchoolDetail = async (req, res) => {
    try {
        const school = await resolveSchool(req.params.id);
        if (!school) {
            return res.send({ message: 'No school found' });
        }
        await school.populate('adminId', 'name email role');
        await school.populate('roles.admins', 'name email role');
        await school.populate('roles.teachers', 'name email role');
        await school.populate('roles.students', 'name rollNum role');
        res.send(school);
    } catch (err) {
        res.status(500).json(err);
    }
};

module.exports = { schoolList, getSchoolDetail };
