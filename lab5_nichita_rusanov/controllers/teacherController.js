const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { sequelize, Teacher, Course } = require('../models');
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

function teacherFromBody(body, id = null) {
    return {
        id,
        name: typeof body.name === 'string' ? body.name.trim() : '',
        email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
        department: typeof body.department === 'string' ? body.department.trim() : '',
        academicDegree: typeof body.academicDegree === 'string' ? body.academicDegree.trim() : ''
    };
}

function renderTeacherForm(res, view, teacher, errors, status = 400) {
    res.status(status).render(view, {
        title: view.endsWith('edit') ? 'Редактирование преподавателя' : 'Добавление преподавателя',
        errors,
        teacher
    });
}

exports.listTeachers = async (req, res, next) => {
    try {
        const teachers = await Teacher.findAll({
            attributes: { include: [[sequelize.fn('COUNT', sequelize.col('Courses.id')), 'courseCount']] },
            include: [{ model: Course, attributes: [] }],
            group: ['Teacher.id'],
            order: [['name', 'ASC']]
        });
        res.render('teachers/index', { title: 'Преподаватели', teachers });
    } catch (error) {
        next(error);
    }
};

exports.showTeacher = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id, {
            include: Course,
            order: [[Course, 'title', 'ASC']]
        }) : null;
        if (!teacher) {
            return next(httpError(404, 'Преподаватель не найден'));
        }
        res.render('teachers/details', { title: teacher.name, teacher, error: null });
    } catch (error) {
        next(error);
    }
};

exports.showCreateForm = (req, res) => {
    renderTeacherForm(res, 'teachers/create', teacherFromBody({}), [], 200);
};

exports.createTeacher = async (req, res, next) => {
    try {
        const teacherData = teacherFromBody(req.body);
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return renderTeacherForm(res, 'teachers/create', teacherData, errors.array().map(error => error.msg));
        }

        const existingTeacher = await Teacher.findOne({ where: { email: teacherData.email } });
        if (existingTeacher) {
            return renderTeacherForm(res, 'teachers/create', teacherData, ['Преподаватель с таким email уже существует'], 409);
        }

        const teacher = await Teacher.create(teacherData);
        logAdminAction(req, 'CREATE TEACHER', 'Teacher', teacher.id);
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
};

exports.showEditForm = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id) : null;
        if (!teacher) {
            return next(httpError(404, 'Преподаватель не найден'));
        }
        renderTeacherForm(res, 'teachers/edit', teacher, [], 200);
    } catch (error) {
        next(error);
    }
};

exports.updateTeacher = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id) : null;
        if (!teacher) {
            return next(httpError(404, 'Преподаватель не найден'));
        }

        const teacherData = teacherFromBody(req.body, teacher.id);
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return renderTeacherForm(res, 'teachers/edit', teacherData, errors.array().map(error => error.msg));
        }

        const existingTeacher = await Teacher.findOne({
            where: { email: teacherData.email, id: { [Op.ne]: teacher.id } }
        });
        if (existingTeacher) {
            return renderTeacherForm(res, 'teachers/edit', teacherData, ['Преподаватель с таким email уже существует'], 409);
        }

        await teacher.update(teacherData);
        logAdminAction(req, 'UPDATE TEACHER', 'Teacher', teacher.id);
        res.redirect(`/teachers/${teacher.id}`);
    } catch (error) {
        next(error);
    }
};

exports.deleteTeacher = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id, { include: Course }) : null;
        if (!teacher) {
            return next(httpError(404, 'Преподаватель не найден'));
        }
        if (teacher.Courses.length > 0) {
            return res.status(409).render('teachers/details', {
                title: teacher.name,
                teacher,
                error: 'Невозможно удалить преподавателя, у которого есть курсы'
            });
        }
        await teacher.destroy();
        logAdminAction(req, 'DELETE TEACHER', 'Teacher', id);
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
};
