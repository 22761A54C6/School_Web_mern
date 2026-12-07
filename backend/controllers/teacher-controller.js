const bcrypt = require('bcrypt');
const { User, Teacher } = require('../models/userSchema.js');
const Subject = require('../models/subjectSchema.js');
const School = require('../models/schoolSchema.js');
const { resolveSchool, resolveSchoolObjectId } = require('../utils/schoolHelper.js');
const { populateClassField } = require('../utils/classHelper.js');

const teacherRegister = async (req, res) => {
    const { name, email, password, role, school, adminID, schoolId, teachSubject, teachSclass } = req.body;
    try {
        const resolvedSchool = await resolveSchool(school || adminID || schoolId);
        if (!resolvedSchool) {
            return res.status(404).send({ message: 'School not found' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(password, salt);

        const teacher = new Teacher({
            name,
            email,
            password: hashedPass,
            role,
            school: resolvedSchool._id,
            schoolId: resolvedSchool.schoolId,
            teachSubject,
            teachSclass,
        });

        const existingTeacherByEmail = await User.findOne({ email });

        if (existingTeacherByEmail) {
            res.send({ message: 'Email already exists' });
        }
        else {
            let result = await teacher.save();
            await School.findByIdAndUpdate(resolvedSchool._id, {
                $addToSet: { 'roles.teachers': result._id },
            });
            await Subject.findByIdAndUpdate(teachSubject, { teacher: teacher._id });
            result.password = undefined;
            res.send(result);
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const teacherLogIn = async (req, res) => {
    try {
        let teacher = await Teacher.findOne({ email: req.body.email });
        if (teacher) {
            const selectedSchool = req.body.schoolId || req.body.school;
            if (
                selectedSchool &&
                String(teacher.school) !== String(selectedSchool) &&
                String(teacher.schoolId) !== String(selectedSchool)
            ) {
                return res.send({ message: "Teacher does not belong to the selected school" });
            }
            const validated = await bcrypt.compare(req.body.password, teacher.password);
            if (validated) {
                teacher = await teacher.populate("teachSubject", "subName sessions")
                teacher = await teacher.populate("school", "schoolName schoolId")
                teacher = await populateClassField(teacher, 'teachSclass');
                delete teacher.password;
                res.send(teacher);
            } else {
                res.send({ message: "Invalid password" });
            }
        } else {
            res.send({ message: "Teacher not found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getTeachers = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        let teachers = await Teacher.find({ school: schoolId })
            .populate("teachSubject", "subName");
        if (teachers.length > 0) {
            let populatedTeachers = await populateClassField(teachers, 'teachSclass');
            let modifiedTeachers = populatedTeachers.map((teacher) => {
                delete teacher.password;
                return teacher;
            });
            res.send(modifiedTeachers);
        } else {
            res.send({ message: "No teachers found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getTeacherDetail = async (req, res) => {
    try {
        let teacher = await Teacher.findById(req.params.id)
            .populate("teachSubject", "subName sessions")
            .populate("school", "schoolName schoolId")
        if (teacher) {
            teacher = await populateClassField(teacher, 'teachSclass');
            delete teacher.password;
            res.send(teacher);
        }
        else {
            res.send({ message: "No teacher found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
}

const updateTeacherSubject = async (req, res) => {
    const { teacherId, teachSubject } = req.body;
    try {
        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            { teachSubject },
            { new: true }
        );

        await Subject.findByIdAndUpdate(teachSubject, { teacher: updatedTeacher._id });

        res.send(updatedTeacher);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteTeacher = async (req, res) => {
    try {
        const deletedTeacher = await Teacher.findByIdAndDelete(req.params.id);
        if (!deletedTeacher) {
            return res.send({ message: 'Teacher not found' });
        }

        await Subject.updateOne(
            { teacher: deletedTeacher._id, teacher: { $exists: true } },
            { $unset: { teacher: 1 } }
        );

        if (deletedTeacher.school) {
            await School.findByIdAndUpdate(deletedTeacher.school, {
                $pull: { 'roles.teachers': deletedTeacher._id },
            });
        }

        res.send(deletedTeacher);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteTeachers = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        const teachersToDelete = await Teacher.find({ school: schoolId }, '_id');
        const deletionResult = await Teacher.deleteMany({ school: schoolId });

        const deletedCount = deletionResult.deletedCount || 0;

        if (deletedCount === 0) {
            res.send({ message: "No teachers found to delete" });
            return;
        }

        await Subject.updateMany(
            { teacher: { $in: teachersToDelete.map(teacher => teacher._id) }, teacher: { $exists: true } },
            { $unset: { teacher: "" }, $unset: { teacher: null } }
        );

        await School.findByIdAndUpdate(schoolId, {
            $pull: { 'roles.teachers': { $in: teachersToDelete.map(t => t._id) } },
        });

        res.send(deletionResult);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteTeachersByClass = async (req, res) => {
    try {
        const teachersToDelete = await Teacher.find({ teachSclass: req.params.id }, '_id school');
        const deletionResult = await Teacher.deleteMany({ teachSclass: req.params.id });

        const deletedCount = deletionResult.deletedCount || 0;

        if (deletedCount === 0) {
            res.send({ message: "No teachers found to delete" });
            return;
        }

        await Subject.updateMany(
            { teacher: { $in: teachersToDelete.map(teacher => teacher._id) }, teacher: { $exists: true } },
            { $unset: { teacher: "" }, $unset: { teacher: null } }
        );

        const schoolIds = [...new Set(teachersToDelete.map(t => String(t.school)).filter(Boolean))];
        if (schoolIds.length > 0) {
            await School.updateMany(
                { _id: { $in: schoolIds } },
                { $pull: { 'roles.teachers': { $in: teachersToDelete.map(t => t._id) } } }
            );
        }

        res.send(deletionResult);
    } catch (error) {
        res.status(500).json(error);
    }
};

const teacherAttendance = async (req, res) => {
    const { status, date } = req.body;

    try {
        const teacher = await Teacher.findById(req.params.id);

        if (!teacher) {
            return res.send({ message: 'Teacher not found' });
        }

        const existingAttendance = teacher.attendance.find(
            (a) =>
                a.date.toDateString() === new Date(date).toDateString()
        );

        if (existingAttendance) {
            existingAttendance.status = status;
        } else {
            teacher.attendance.push({ date, status });
        }

        const result = await teacher.save();
        return res.send(result);
    } catch (error) {
        res.status(500).json(error)
    }
};

module.exports = {
    teacherRegister,
    teacherLogIn,
    getTeachers,
    getTeacherDetail,
    updateTeacherSubject,
    deleteTeacher,
    deleteTeachers,
    deleteTeachersByClass,
    teacherAttendance
};