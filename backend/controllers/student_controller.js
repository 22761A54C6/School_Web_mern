const bcrypt = require('bcrypt');
const { Student } = require('../models/userSchema.js');
const Subject = require('../models/subjectSchema.js');
const School = require('../models/schoolSchema.js');
const { resolveSchool, resolveSchoolObjectId } = require('../utils/schoolHelper.js');
const { populateClassField } = require('../utils/classHelper.js');

const studentRegister = async (req, res) => {
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(req.body.password, salt);

        const resolvedSchool = await resolveSchool(req.body.adminID || req.body.school || req.body.schoolId);
        if (!resolvedSchool) {
            return res.status(404).send({ message: 'School not found' });
        }

        const existingStudent = await Student.findOne({
            rollNum: req.body.rollNum,
            school: resolvedSchool._id,
            sclassName: req.body.sclassName,
        });

        if (existingStudent) {
            res.send({ message: 'Roll Number already exists' });
        }
        else {
            const student = new Student({
                ...req.body,
                school: resolvedSchool._id,
                schoolId: resolvedSchool.schoolId,
                password: hashedPass
            });

            let result = await student.save();
            await School.findByIdAndUpdate(resolvedSchool._id, {
                $addToSet: { 'roles.students': result._id },
            });

            result.password = undefined;
            res.send(result);
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const studentLogIn = async (req, res) => {
    try {
        const selectedSchool = req.body.schoolId || req.body.school;
        const query = { rollNum: req.body.rollNum };
        if (req.body.studentName) {
            query.name = req.body.studentName;
        }
        if (selectedSchool) {
            query.$or = [{ school: selectedSchool }, { schoolId: selectedSchool }];
        }

        const candidates = await Student.find(query);
        if (candidates.length === 0 && selectedSchool) {
            const anyQuery = { rollNum: req.body.rollNum };
            if (req.body.studentName) {
                anyQuery.name = req.body.studentName;
            }
            const anySchoolStudent = await Student.findOne(anyQuery);
            if (anySchoolStudent) {
                return res.send({ message: "Student does not belong to the selected school" });
            }
        }
        if (candidates.length > 0) {
            let matchedStudent = null;
            for (const candidate of candidates) {
                if (await bcrypt.compare(req.body.password, candidate.password)) {
                    matchedStudent = candidate;
                    break;
                }
            }
            if (matchedStudent) {
                matchedStudent = await matchedStudent.populate("school", "schoolName schoolId");
                matchedStudent = await populateClassField(matchedStudent, 'sclassName');
                delete matchedStudent.password;
                delete matchedStudent.examResult;
                delete matchedStudent.attendance;
                res.send(matchedStudent);
            } else {
                res.send({ message: "Invalid password" });
            }
        } else {
            res.send({ message: "Student not found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getStudents = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        let students = await Student.find({ school: schoolId });
        if (students.length > 0) {
            let populatedStudents = await populateClassField(students, 'sclassName');
            let modifiedStudents = populatedStudents.map((student) => {
                delete student.password;
                return student;
            });
            res.send(modifiedStudents);
        } else {
            res.send({ message: "No students found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getStudentDetail = async (req, res) => {
    try {
        let student = await Student.findById(req.params.id)
            .populate("school", "schoolName schoolId")
            .populate("examResult.subName", "subName")
            .populate("attendance.subName", "subName sessions");
        if (student) {
            student = await populateClassField(student, 'sclassName');
            delete student.password;
            res.send(student);
        }
        else {
            res.send({ message: "No student found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
}

const deleteStudent = async (req, res) => {
    try {
        const result = await Student.findByIdAndDelete(req.params.id)
        if (result && result.school) {
            await School.findByIdAndUpdate(result.school, {
                $pull: { 'roles.students': result._id },
            });
        }
        res.send(result)
    } catch (error) {
        res.status(500).json(error);
    }
}

const deleteStudents = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        const studentsToDelete = await Student.find({ school: schoolId }, '_id');
        const result = await Student.deleteMany({ school: schoolId })
        if (result.deletedCount === 0) {
            res.send({ message: "No students found to delete" })
        } else {
            await School.findByIdAndUpdate(schoolId, {
                $pull: { 'roles.students': { $in: studentsToDelete.map(s => s._id) } },
            });
            res.send(result)
        }
    } catch (error) {
        res.status(500).json(error);
    }
}

const deleteStudentsByClass = async (req, res) => {
    try {
        const studentsToDelete = await Student.find({ sclassName: req.params.id }, '_id school');
        const result = await Student.deleteMany({ sclassName: req.params.id })
        if (result.deletedCount === 0) {
            res.send({ message: "No students found to delete" })
        } else {
            const schoolIds = [...new Set(studentsToDelete.map(s => String(s.school)).filter(Boolean))];
            if (schoolIds.length > 0) {
                await School.updateMany(
                    { _id: { $in: schoolIds } },
                    { $pull: { 'roles.students': { $in: studentsToDelete.map(s => s._id) } } }
                );
            }
            res.send(result)
        }
    } catch (error) {
        res.status(500).json(error);
    }
}

const updateStudent = async (req, res) => {
    try {
        if (req.body.password) {
            const salt = await bcrypt.genSalt(10)
            res.body.password = await bcrypt.hash(res.body.password, salt)
        }
        let result = await Student.findByIdAndUpdate(req.params.id,
            { $set: req.body },
            { new: true })

        result.password = undefined;
        res.send(result)
    } catch (error) {
        res.status(500).json(error);
    }
}

const updateExamResult = async (req, res) => {
    const { subName, marksObtained } = req.body;

    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.send({ message: 'Student not found' });
        }

        const existingResult = student.examResult.find(
            (result) => result.subName.toString() === subName
        );

        if (existingResult) {
            existingResult.marksObtained = marksObtained;
        } else {
            student.examResult.push({ subName, marksObtained });
        }

        const result = await student.save();
        return res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};

const studentAttendance = async (req, res) => {
    const { subName, status, date } = req.body;

    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.send({ message: 'Student not found' });
        }

        const subject = await Subject.findById(subName);

        const existingAttendance = student.attendance.find(
            (a) =>
                a.date.toDateString() === new Date(date).toDateString() &&
                a.subName.toString() === subName
        );

        if (existingAttendance) {
            existingAttendance.status = status;
        } else {
            // Check if the student has already attended the maximum number of sessions
            const attendedSessions = student.attendance.filter(
                (a) => a.subName.toString() === subName
            ).length;

            if (attendedSessions >= subject.sessions) {
                return res.send({ message: 'Maximum attendance limit reached' });
            }

            student.attendance.push({ date, status, subName });
        }

        const result = await student.save();
        return res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};

const clearAllStudentsAttendanceBySubject = async (req, res) => {
    const subName = req.params.id;

    try {
        const result = await Student.updateMany(
            { 'attendance.subName': subName },
            { $pull: { attendance: { subName } } }
        );
        return res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};

const clearAllStudentsAttendance = async (req, res) => {
    const schoolId = await resolveSchoolObjectId(req.params.id)

    try {
        const result = await Student.updateMany(
            { school: schoolId },
            { $set: { attendance: [] } }
        );

        return res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};

const removeStudentAttendanceBySubject = async (req, res) => {
    const studentId = req.params.id;
    const subName = req.body.subId

    try {
        const result = await Student.updateOne(
            { _id: studentId },
            { $pull: { attendance: { subName: subName } } }
        );

        return res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};


const removeStudentAttendance = async (req, res) => {
    const studentId = req.params.id;

    try {
        const result = await Student.updateOne(
            { _id: studentId },
            { $set: { attendance: [] } }
        );

        return res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};


module.exports = {
    studentRegister,
    studentLogIn,
    getStudents,
    getStudentDetail,
    deleteStudents,
    deleteStudent,
    updateStudent,
    studentAttendance,
    deleteStudentsByClass,
    updateExamResult,

    clearAllStudentsAttendanceBySubject,
    clearAllStudentsAttendance,
    removeStudentAttendanceBySubject,
    removeStudentAttendance,
};