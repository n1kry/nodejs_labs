const { Op } = require('sequelize');
const { Course, Teacher } = require('../models');

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function renderNotFound(req, res) {
    return res.status(404).render('404', {
        title: '404 - Курс не найден',
        requestedUrl: req.originalUrl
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
            Course.findAll({
                where,
                include: Teacher,
                order: [['title', 'ASC']]
            }),
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);

        res.render('courses/index', {
            title: 'Учебные курсы',
            courses,
            teachers,
            search,
            teacherId,
            semester
        });
    } catch (error) {
        next(error);
    }
};

exports.showCourse = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const course = id ? await Course.findByPk(id, { include: Teacher }) : null;

        if (!course) {
            return renderNotFound(req, res);
        }

        res.render('courses/details', {
            title: course.title,
            course
        });
    } catch (error) {
        next(error);
    }
};

exports.showCreateForm = async (req, res, next) => {
    try {
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/create', {
            title: 'Добавление курса',
            errors: [],
            teachers,
            course: {
                title: '',
                credits: '',
                semester: '',
                description: '',
                teacherId: ''
            }
        });
    } catch (error) {
        next(error);
    }
};

exports.createCourse = async (req, res, next) => {
    try {
        await Course.create(req.validatedCourse);
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
};

exports.showEditForm = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const [course, teachers] = await Promise.all([
            id ? Course.findByPk(id) : null,
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);

        if (!course) {
            return renderNotFound(req, res);
        }

        res.render('courses/edit', {
            title: 'Редактирование курса',
            errors: [],
            course,
            teachers
        });
    } catch (error) {
        next(error);
    }
};

exports.updateCourse = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const course = id ? await Course.findByPk(id) : null;

        if (!course) {
            return renderNotFound(req, res);
        }

        await course.update(req.validatedCourse);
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
            return renderNotFound(req, res);
        }

        await course.destroy();
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
};
