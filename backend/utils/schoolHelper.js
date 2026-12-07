const School = require('../models/schoolSchema.js');

/**
 * Resolve a School document from its UUID _id, schoolId, or linked adminId.
 */
const resolveSchool = async (identifier) => {
    if (!identifier) return null;

    const id = String(identifier);
    return School.findOne({
        $or: [
            { _id: id },
            { schoolId: id },
            { adminId: id },
            { 'roles.admins': id },
        ],
    });
};

/**
 * Return the school ID string to match against `school` fields across collections,
 * falling back to the raw identifier when no School record exists yet.
 */
const resolveSchoolObjectId = async (identifier) => {
    const school = await resolveSchool(identifier);
    return school ? school._id : identifier;
};

module.exports = { resolveSchool, resolveSchoolObjectId };
