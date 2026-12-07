const School = require('../models/schoolSchema.js');

/**
 * Populate a class reference field (`sclassName` or `teachSclass`) from the
 * embedded `classes` array inside `schools` documents, returning plain objects.
 */
const populateClassField = async (input, fieldName) => {
    if (!input) return input;

    const isArray = Array.isArray(input);
    const items = (isArray ? input : [input]).map((doc) =>
        doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...doc }
    );

    const classIds = [
        ...new Set(
            items
                .map((item) => item[fieldName])
                .filter(Boolean)
                .map((id) => String(id))
        ),
    ];

    if (classIds.length === 0) {
        return isArray ? items : items[0];
    }

    const schoolDocs = await School.find(
        { 'classes._id': { $in: classIds } },
        'classes'
    ).lean();

    const classMap = new Map();
    for (const doc of schoolDocs) {
        for (const cls of doc.classes || []) {
            classMap.set(String(cls._id), { _id: cls._id, sclassName: cls.sclassName });
        }
    }

    for (const item of items) {
        const rawId = item[fieldName];
        if (rawId && classMap.has(String(rawId))) {
            item[fieldName] = classMap.get(String(rawId));
        }
    }

    return isArray ? items : items[0];
};

module.exports = { populateClassField };
