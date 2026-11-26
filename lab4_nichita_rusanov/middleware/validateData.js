const { Op } = require('sequelize');
const { Teacher } = require('../models');

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function stringValue(value) {
    return typeof value === 'string' ? value.trim() : '';
}

async function validateTeacher(req, res, next) {
    try {
        const teacherId = req.params.id ? parseId(req.params.id) : null;

        if (req.params.id) {
            if (!teacherId) {
                return next();
            }

            const existingTeacher = await Teacher.findByPk(teacherId);
            if (!existingTeacher) {
                return next();
            }
        }

        const teacher = {
            id: teacherId,
            name: stringValue(req.body.name),
            email: stringValue(req.body.email).toLowerCase(),
            department: stringValue(req.body.department),
            academicDegree: stringValue(req.body.academicDegree)
        };
        const errors = [];

        if (!teacher.name) {
            errors.push('Имя преподавателя обязательно');
        }

        if (!teacher.email) {
            errors.push('Email обязателен');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(teacher.email)) {
            errors.push('Введите корректный email');
        }

        if (!teacher.department) {
            errors.push('Кафедра обязательна');
        }

        if (!teacher.academicDegree) {
            errors.push('Учёная степень обязательна');
        }

        if (teacher.email && !errors.includes('Введите корректный email')) {
            const where = { email: teacher.email };
            if (teacherId) {
                where.id = { [Op.ne]: teacherId };
            }

            const teacherWithEmail = await Teacher.findOne({ where });
            if (teacherWithEmail) {
                errors.push('Преподаватель с таким email уже существует');
            }
        }

        if (errors.length > 0) {
            return res.status(400).render(req.params.id ? 'teachers/edit' : 'teachers/create', {
                title: req.params.id ? 'Редактирование преподавателя' : 'Добавление преподавателя',
                errors,
                teacher
            });
        }

        req.validatedTeacher = {
            name: teacher.name,
            email: teacher.email,
            department: teacher.department,
            academicDegree: teacher.academicDegree
        };
        next();
    } catch (error) {
        next(error);
    }
}

async function validateCourse(req, res, next) {
    try {
        const courseId = req.params.id ? parseId(req.params.id) : null;

        if (req.params.id) {
            if (!courseId) {
                return next();
            }

            const existingCourse = await require('../models').Course.findByPk(courseId);
            if (!existingCourse) {
                return next();
            }
        }

        const course = {
            id: courseId,
            title: stringValue(req.body.title),
            credits: stringValue(req.body.credits),
            semester: stringValue(req.body.semester),
            description: stringValue(req.body.description),
            teacherId: stringValue(req.body.teacherId)
        };
        const errors = [];
        const credits = Number(course.credits);
        const semester = Number(course.semester);
        const teacherId = parseId(course.teacherId);

        if (!course.title) {
            errors.push('Название дисциплины обязательно');
        }

        if (!course.credits || !Number.isInteger(credits) || credits <= 0) {
            errors.push('Количество кредитов должно быть положительным целым числом');
        }

        if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
            errors.push('Семестр должен быть целым числом от 1 до 8');
        }

        if (!course.description) {
            errors.push('Описание дисциплины обязательно');
        }

        if (!teacherId) {
            errors.push('Выберите преподавателя');
        } else {
            const teacher = await Teacher.findByPk(teacherId);
            if (!teacher) {
                errors.push('Выбранный преподаватель не существует');
            }
        }

        if (errors.length > 0) {
            const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
            return res.status(400).render(req.params.id ? 'courses/edit' : 'courses/create', {
                title: req.params.id ? 'Редактирование курса' : 'Добавление курса',
                errors,
                course,
                teachers
            });
        }

        req.validatedCourse = {
            title: course.title,
            credits,
            semester,
            description: course.description,
            teacherId
        };
        next();
    } catch (error) {
        next(error);
    }
}

module.exports = {
    validateTeacher,
    validateCourse
};
