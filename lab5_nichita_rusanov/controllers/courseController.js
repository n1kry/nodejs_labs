const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Course, Teacher } = require('../models');
const { logAdminAction } = require('../middleware/logger');

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function httpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function courseFromBody(body, id = null) {
    return {
        id,
        title: typeof body.title === 'string' ? body.title.trim() : '',
        credits: typeof body.credits === 'string' ? body.credits : '',
        semester: typeof body.semester === 'string' ? body.semester : '',
        description: typeof body.description === 'string' ? body.description.trim() : '',
        teacherId: typeof body.teacherId === 'string' ? body.teacherId : ''
    };
}

async function renderCourseForm(res, view, course, errors, status = 400) {
    const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
    res.status(status).render(view, {
        title: view.endsWith('edit') ? 'Редактирование курса' : 'Добавление курса',
        errors,
        course,
        teachers
    });
}

exports.redirectToCourses = (req, res) => {
    res.redirect('/courses');
};

exports.listCourses = async (req, res, next) => {
    try {
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
        const teacherId = typeof req.query.teacherId === 'string' ? req.query.teacherId : '';
        const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
        const where = {};

        if (search) {
            where.title = { [Op.iLike]: `%${search}%` };
        }
        if (teacherId) {
            where.teacherId = parseId(teacherId) || -1;
        }
        if (semester) {
            const semesterNumber = Number(semester);
            where.semester = Number.isInteger(semesterNumber) ? semesterNumber : -1;
        }

        const [courses, teachers] = await Promise.all([
            Course.findAll({ where, include: Teacher, order: [['title', 'ASC']] }),
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);

        res.render('courses/index', { title: 'Учебные курсы', courses, teachers, search, teacherId, semester });
    } catch (error) {
        next(error);
    }
};

exports.showCourse = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const course = id ? await Course.findByPk(id, { include: Teacher }) : null;
        if (!course) {
            return next(httpError(404, 'Курс не найден'));
        }
        res.render('courses/details', { title: course.title, course });
    } catch (error) {
        next(error);
    }
};

exports.showCreateForm = async (req, res, next) => {
    try {
        await renderCourseForm(res, 'courses/create', courseFromBody({}), [], 200);
    } catch (error) {
        next(error);
    }
};

exports.createCourse = async (req, res, next) => {
    try {
        const courseData = courseFromBody(req.body);
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return await renderCourseForm(res, 'courses/create', courseData, errors.array().map(error => error.msg));
        }

        const teacher = await Teacher.findByPk(Number(courseData.teacherId));
        if (!teacher) {
            return await renderCourseForm(res, 'courses/create', courseData, ['Выбранный преподаватель не существует']);
        }

        const course = await Course.create({
            title: courseData.title,
            credits: Number(courseData.credits),
            semester: Number(courseData.semester),
            description: courseData.description,
            teacherId: teacher.id
        });

        logAdminAction(req, 'CREATE COURSE', 'Course', course.id);
        req.app.get('io').emit('courseCreated', {
            title: course.title,
            teacherName: teacher.name,
            createdAt: new Date().toISOString()
        });
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
};

exports.showEditForm = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const course = id ? await Course.findByPk(id) : null;
        if (!course) {
            return next(httpError(404, 'Курс не найден'));
        }
        await renderCourseForm(res, 'courses/edit', course, [], 200);
    } catch (error) {
        next(error);
    }
};

exports.updateCourse = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const course = id ? await Course.findByPk(id) : null;
        if (!course) {
            return next(httpError(404, 'Курс не найден'));
        }

        const courseData = courseFromBody(req.body, course.id);
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return await renderCourseForm(res, 'courses/edit', courseData, errors.array().map(error => error.msg));
        }

        const teacher = await Teacher.findByPk(Number(courseData.teacherId));
        if (!teacher) {
            return await renderCourseForm(res, 'courses/edit', courseData, ['Выбранный преподаватель не существует']);
        }

        await course.update({
            title: courseData.title,
            credits: Number(courseData.credits),
            semester: Number(courseData.semester),
            description: courseData.description,
            teacherId: teacher.id
        });
        logAdminAction(req, 'UPDATE COURSE', 'Course', course.id);
        res.redirect(`/courses/${course.id}`);
    } catch (error) {
        next(error);
    }
};

exports.deleteCourse = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const course = id ? await Course.findByPk(id) : null;
        if (!course) {
            return next(httpError(404, 'Курс не найден'));
        }
        await course.destroy();
        logAdminAction(req, 'DELETE COURSE', 'Course', id);
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
};
