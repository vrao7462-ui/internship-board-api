
'use strict';

const DOMAINS = [
    "Cloud Computing",
    "Content Writing",
    "Cyber Security",
    "Data Analytics",
    "Digital Marketing",
    "Full Stack Development",
    "Python Development",
    "UI/UX"
];

const MODES = [
    "Remote",
    "Hybrid",
    "On-site"
];

const FIELDS = [
    "id",
    "title",
    "domain",
    "mode",
    "location",
    "skills",
    "openings",
    "duration_weeks",
    "apply_by",
    "applications_open",
    "summary",
    "team",
    "organisation"
];

const REQUIRED = [
    "id",
    "title",
    "domain",
    "mode",
    "location",
    "skills",
    "openings",
    "duration_weeks",
    "apply_by"
];

// Validate a real calendar date

function isRealDate(text) {

    if (
        typeof text !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(text)
    ) {
        return false;
    }

    const date = new Date(`${text}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === text
    );
}

// Main validation function

function validateInternship(body, { partial = false } = {}) {

    if (
        body === null ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return [
            {
                field: "body",
                message: "Send a JSON object"
            }
        ];
    }

    const errors = [];

    const has = field =>
        Object.prototype.hasOwnProperty.call(body, field);

    const addError = (field, message) => {
        errors.push({ field, message });
    };

    // Reject unknown fields

    for (const key of Object.keys(body)) {

        if (!FIELDS.includes(key)) {
            addError(key, "Unknown field");
        }
    }

    // Check required fields

    if (!partial) {

        for (const field of REQUIRED) {

            if (!has(field)) {
                addError(field, "Required");
            }
        }
    }

    // Validate ID

    if (has("id")) {

        if (partial) {
            addError("id", "ID cannot be changed");
        }

        else if (
            typeof body.id !== "string" ||
            !/^INT-\d{3,}$/.test(body.id)
        ) {
            addError("id", "Use format INT-101");
        }
    }

    // Validate title

    if (
        has("title") &&
        (
            typeof body.title !== "string" ||
            body.title.trim().length < 3 ||
            body.title.length > 80
        )
    ) {
        addError("title", "Title must be 3-80 characters");
    }

    // Validate domain

    if (
        has("domain") &&
        !DOMAINS.includes(body.domain)
    ) {
        addError("domain", "Invalid domain");
    }

    // Validate work mode

    if (
        has("mode") &&
        !MODES.includes(body.mode)
    ) {
        addError("mode", "Invalid work mode");
    }

    // Validate location

    if (
        has("location") &&
        (
            typeof body.location !== "string" ||
            body.location.trim().length < 2 ||
            body.location.length > 60
        )
    ) {
        addError("location", "Location must be 2-60 characters");
    }

    // Validate skills

    if (has("skills")) {

        const validSkills =
            Array.isArray(body.skills) &&
            body.skills.length >= 1 &&
            body.skills.length <= 8 &&
            body.skills.every(skill =>
                typeof skill === "string" &&
                skill.trim().length >= 1 &&
                skill.length <= 30
            );

        if (!validSkills) {
            addError("skills", "Provide 1-8 valid skills");
        }
    }

    // Validate number of openings

    if (
        has("openings") &&
        (
            !Number.isInteger(body.openings) ||
            body.openings < 1 ||
            body.openings > 50
        )
    ) {
        addError("openings", "Openings must be between 1 and 50");
    }

    // Validate duration

    if (
        has("duration_weeks") &&
        (
            !Number.isInteger(body.duration_weeks) ||
            body.duration_weeks < 1 ||
            body.duration_weeks > 26
        )
    ) {
        addError("duration_weeks", "Duration must be 1-26 weeks");
    }

    // Validate application deadline

    if (
        has("apply_by") &&
        !isRealDate(body.apply_by)
    ) {
        addError("apply_by", "Enter a valid YYYY-MM-DD date");
    }

    // Validate boolean

    if (
        has("applications_open") &&
        typeof body.applications_open !== "boolean"
    ) {
        addError("applications_open", "Must be true or false");
    }

    // Validate optional text fields

    for (const field of ["summary", "team", "organisation"]) {

        if (
            has(field) &&
            (
                typeof body[field] !== "string" ||
                body[field].length > 300
            )
        ) {
            addError(field, "Maximum 300 characters");
        }
    }

    return errors;
}

module.exports = {
    validateInternship,
    isRealDate,
    DOMAINS,
    MODES,
    FIELDS
};
