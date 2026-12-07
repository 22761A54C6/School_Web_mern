const Complain = require('../models/complainSchema.js');
const { User } = require('../models/userSchema.js');
const { resolveSchool, resolveSchoolObjectId } = require('../utils/schoolHelper.js');

const complainCreate = async (req, res) => {
    try {
        const userDoc = await User.findById(req.body.user);
        if (!userDoc) {
            return res.status(404).send({ message: 'User not found' });
        }

        const relatedSchool = await resolveSchool(
            userDoc.school || userDoc.schoolId || userDoc._id || req.body.school || req.body.adminID || req.body.schoolId
        );
        if (!relatedSchool) {
            return res.status(404).send({ message: 'Related school not found for user' });
        }

        const complain = new Complain({
            ...req.body,
            user: userDoc._id,
            school: relatedSchool._id,
            schoolId: relatedSchool.schoolId,
        });
        const result = await complain.save();
        res.send(result);
    } catch (err) {
        res.status(500).json(err);
    }
};

const complainList = async (req, res) => {
    try {
        const schoolId = await resolveSchoolObjectId(req.params.id);
        let complains = await Complain.find({ school: schoolId })
            .populate('user', 'name role schoolId')
            .populate('school', 'schoolName schoolId');
        if (complains.length > 0) {
            res.send(complains);
        } else {
            res.send({ message: 'No complains found' });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

module.exports = { complainCreate, complainList };
