const Notice = require('../models/noticeSchema.js');
const { resolveSchoolObjectId } = require('../utils/schoolHelper.js');

const noticeCreate = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.body.adminID || req.body.school || req.body.schoolId);
        const notice = new Notice({
            ...req.body,
            school: schoolId
        })
        const result = await notice.save()
        res.send(result)
    } catch (err) {
        res.status(500).json(err);
    }
};

const noticeList = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        let notices = await Notice.find({ school: schoolId })
        if (notices.length > 0) {
            res.send(notices)
        } else {
            res.send({ message: "No notices found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const updateNotice = async (req, res) => {
    try {
        const result = await Notice.findByIdAndUpdate(req.params.id,
            { $set: req.body },
            { new: true })
        res.send(result)
    } catch (error) {
        res.status(500).json(error);
    }
}

const deleteNotice = async (req, res) => {
    try {
        const result = await Notice.findByIdAndDelete(req.params.id)
        res.send(result)
    } catch (error) {
        res.status(500).json(err);
    }
}

const deleteNotices = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        const result = await Notice.deleteMany({ school: schoolId })
        if (result.deletedCount === 0) {
            res.send({ message: "No notices found to delete" })
        } else {
            res.send(result)
        }
    } catch (error) {
        res.status(500).json(err);
    }
}

module.exports = { noticeCreate, noticeList, updateNotice, deleteNotice, deleteNotices };