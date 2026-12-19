
'use strict';

const express = require('express');

const {
    validateInternship
} = require('./validate');

const {
    toRow,
    COLUMNS
} = require('./db');

const PAGE_SIZE_DEFAULT = 10;
const PAGE_SIZE_MAX = 50;

// Success response

function ok(res, data, extra = {}, code = 200) {

    return res.status(code).json({
        status: 'ok',
        data,
        ...extra
    });
}

// Error response

function fail(res, code, errorCode, message, details) {

    const error = {
        code: errorCode,
        message
    };

    if (details) {
        error.details = details;
    }

    return res.status(code).json({
        status: 'error',
        error
    });
}

// Convert database record into API object

function toApi(row) {

    return {
        ...row,
        skills: JSON.parse(row.skills),
        applications_open: row.applications_open === 1
    };
}

// Create Express application

function createApp(db) {

    const app = express();

    app.disable('x-powered-by');

    app.use(express.json({
        limit: '20kb'
    }));

    // Health check

    app.get('/api/health', (req, res) => {

        return ok(res, {
            uptime_s: Math.round(process.uptime())
        });
    });

    // 1. GET ALL INTERNSHIPS

    app.get('/api/internships', (req, res) => {

        const parseNumber = (value, fallback) => {

            if (value === undefined) {
                return fallback;
            }

            if (
                typeof value !== 'string' ||
                !/^\d+$/.test(value)
            ) {
                return NaN;
            }

            return Number(value);
        };

        const page = parseNumber(req.query.page, 1);

        const pageSize = parseNumber(
            req.query.pageSize,
            PAGE_SIZE_DEFAULT
        );

        const errors = [];

        if (
            !Number.isSafeInteger(page) ||
            page < 1
        ) {
            errors.push({
                field: 'page',
                message: 'Page must be a positive integer'
            });
        }

        if (
            !Number.isSafeInteger(pageSize) ||
            pageSize < 1 ||
            pageSize > PAGE_SIZE_MAX
        ) {
            errors.push({
                field: 'pageSize',
                message: 'Page size must be between 1 and 50'
            });
        }

        for (const field of ['q', 'domain', 'mode']) {

            if (
                req.query[field] !== undefined &&
                typeof req.query[field] !== 'string'
            ) {
                errors.push({
                    field,
                    message: 'Must be a string'
                });
            }
        }

        const offset = (page - 1) * pageSize;

        if (
            errors.length === 0 &&
            !Number.isSafeInteger(offset)
        ) {
            errors.push({
                field: 'page',
                message: 'Page is too large'
            });
        }

        if (errors.length > 0) {

            return fail(
                res,
                400,
                'VALIDATION_ERROR',
                'Invalid query parameters',
                errors
            );
        }

        const conditions = [];
        const values = [];

        // Search by title or skills

        if (req.query.q) {

            const search = `%${req.query.q.trim()}%`;

            conditions.push(
                '(title LIKE ? OR skills LIKE ?)'
            );

            values.push(search, search);
        }

        // Domain filter

        if (req.query.domain) {

            conditions.push('domain = ?');

            values.push(req.query.domain);
        }

        // Work mode filter

        if (req.query.mode) {

            conditions.push('mode = ?');

            values.push(req.query.mode);
        }

        const where = conditions.length
            ? ' WHERE ' + conditions.join(' AND ')
            : '';

        // Count matching records

        const total = db.prepare(
            `SELECT COUNT(*) AS n
             FROM internships${where}`
        ).get(...values).n;

        // Get records with pagination

        const rows = db.prepare(
            `SELECT * FROM internships${where}
             ORDER BY id
             LIMIT ? OFFSET ?`
        ).all(...values, pageSize, offset);

        return ok(
            res,
            rows.map(toApi),
            {
                pagination: {
                    page,
                    pageSize,
                    total,
                    totalPages: Math.ceil(total / pageSize)
                }
            }
        );
    });

    // 2. GET SINGLE INTERNSHIP

    app.get('/api/internships/:id', (req, res) => {

        const row = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(req.params.id);

        if (!row) {

            return fail(
                res,
                404,
                'NOT_FOUND',
                'Internship not found'
            );
        }

        return ok(res, toApi(row));
    });

    // 3. CREATE INTERNSHIP

    app.post('/api/internships', (req, res) => {

        const errors = validateInternship(req.body);

        if (errors.length > 0) {

            return fail(
                res,
                400,
                'VALIDATION_ERROR',
                'Some fields are not valid',
                errors
            );
        }

        const existing = db.prepare(
            'SELECT id FROM internships WHERE id = ?'
        ).get(req.body.id);

        if (existing) {

            return fail(
                res,
                409,
                'CONFLICT',
                'Internship ID already exists'
            );
        }

        const placeholders = COLUMNS
            .map(() => '?')
            .join(', ');

        db.prepare(
            `INSERT INTO internships
             (${COLUMNS.join(', ')})
             VALUES (${placeholders})`
        ).run(...toRow(req.body));

        const newRow = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(req.body.id);

        res.location(
            `/api/internships/${req.body.id}`
        );

        return ok(
            res,
            toApi(newRow),
            {},
            201
        );
    });

    // 4. UPDATE INTERNSHIP

    app.patch('/api/internships/:id', (req, res) => {

        const existing = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(req.params.id);

        if (!existing) {

            return fail(
                res,
                404,
                'NOT_FOUND',
                'Internship not found'
            );
        }

        const errors = validateInternship(
            req.body,
            { partial: true }
        );

        if (errors.length > 0) {

            return fail(
                res,
                400,
                'VALIDATION_ERROR',
                'Some fields are not valid',
                errors
            );
        }

        const updated = {
            ...toApi(existing),
            ...req.body
        };

        const columns = COLUMNS.filter(
            column => column !== 'id'
        );

        const assignments = columns
            .map(column => `${column} = ?`)
            .join(', ');

        const values = toRow(updated).slice(1);

        db.prepare(
            `UPDATE internships
             SET ${assignments}
             WHERE id = ?`
        ).run(...values, req.params.id);

        const row = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(req.params.id);

        return ok(res, toApi(row));
    });

    // 5. DELETE INTERNSHIP

    app.delete('/api/internships/:id', (req, res) => {

        const result = db.prepare(
            'DELETE FROM internships WHERE id = ?'
        ).run(req.params.id);

        if (Number(result.changes) === 0) {

            return fail(
                res,
                404,
                'NOT_FOUND',
                'Internship not found'
            );
        }

        return res.status(204).end();
    });

    // Handle unknown routes

    app.use((req, res) => {

        return fail(
            res,
            404,
            'NOT_FOUND',
            'No such route'
        );
    });

    // Handle unexpected errors

    app.use((err, req, res, next) => {

        if (err.type === 'entity.parse.failed') {

            return fail(
                res,
                400,
                'BAD_JSON',
                'The request body is not valid JSON'
            );
        }

        if (err.type === 'entity.too.large') {

            return fail(
                res,
                413,
                'TOO_LARGE',
                'The request body is too large'
            );
        }

        console.error('Unexpected server error');

        return fail(
            res,
            500,
            'SERVER_ERROR',
            'Something went wrong'
        );
    });

    return app;
}

module.exports = {
    createApp,
    ok,
    fail,
    toApi,
    PAGE_SIZE_DEFAULT,
    PAGE_SIZE_MAX,
    COLUMNS,
    toRow
};
