const { sequelize, Teacher, Course } = require('../models');

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function renderNotFound(req, res) {
    return res.status(404).render('404', {
        title: '404 - Преподаватель не найден',
        requestedUrl: req.originalUrl
    });
}

function teacherFromBody(body, id) {
    return {
        id,
        name: typeof body.name === 'string' ? body.name.trim() : '',
        email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
        department: typeof body.department === 'string' ? body.department.trim() : '',
        academicDegree: typeof body.academicDegree === 'string' ? body.academicDegree.trim() : ''
    };
}

exports.listTeachers = async (req, res, next) => {
    try {
        const teachers = await Teacher.findAll({
            attributes: {
                include: [[sequelize.fn('COUNT', sequelize.col('Courses.id')), 'courseCount']]
            },
            include: [{ model: Course, attributes: [] }],
            group: ['Teacher.id'],
            order: [['name', 'ASC']]
        });

        res.render('teachers/index', {
            title: 'Преподаватели',
            teachers
        });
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
            return renderNotFound(req, res);
        }

        res.render('teachers/details', {
            title: teacher.name,
            teacher,
            error: null
        });
    } catch (error) {
        next(error);
    }
};

exports.showCreateForm = (req, res) => {
    res.render('teachers/create', {
        title: 'Добавление преподавателя',
        errors: [],
        teacher: {
            name: '',
            email: '',
            department: '',
            academicDegree: ''
        }
    });
};

exports.createTeacher = async (req, res, next) => {
    try {
        await Teacher.create(req.validatedTeacher);
        res.redirect('/teachers');
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).render('teachers/create', {
                title: 'Добавление преподавателя',
                errors: ['Преподаватель с таким email уже существует'],
                teacher: teacherFromBody(req.body, null)
            });
        }
        next(error);
    }
};

exports.showEditForm = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id) : null;

        if (!teacher) {
            return renderNotFound(req, res);
        }

        res.render('teachers/edit', {
            title: 'Редактирование преподавателя',
            errors: [],
            teacher
        });
    } catch (error) {
        next(error);
    }
};

exports.updateTeacher = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id) : null;

        if (!teacher) {
            return renderNotFound(req, res);
        }

        await teacher.update(req.validatedTeacher);
        res.redirect(`/teachers/${teacher.id}`);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).render('teachers/edit', {
                title: 'Редактирование преподавателя',
                errors: ['Преподаватель с таким email уже существует'],
                teacher: teacherFromBody(req.body, req.params.id)
            });
        }
        next(error);
    }
};

exports.deleteTeacher = async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        const teacher = id ? await Teacher.findByPk(id, { include: Course }) : null;

        if (!teacher) {
            return renderNotFound(req, res);
        }

        if (teacher.Courses.length > 0) {
            return res.status(409).render('teachers/details', {
                title: teacher.name,
                teacher,
                error: 'Невозможно удалить преподавателя, у которого есть курсы'
            });
        }

        await teacher.destroy();
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
};
