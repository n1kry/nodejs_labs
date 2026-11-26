const courses = require('../models/courseModel');

function validateCourse(req, res, next) {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const teacher = typeof req.body.teacher === 'string' ? req.body.teacher.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const creditsValue = typeof req.body.credits === 'string' ? req.body.credits.trim() : '';
    const semesterValue = typeof req.body.semester === 'string' ? req.body.semester.trim() : '';
    const credits = Number(creditsValue);
    const semester = Number(semesterValue);
    const errors = [];

    if (!title) {
        errors.push('Название дисциплины обязательно');
    }

    if (!teacher) {
        errors.push('Преподаватель обязателен');
    }

    if (!creditsValue || !Number.isFinite(credits) || credits <= 0) {
        errors.push('Количество кредитов должно быть положительным числом');
    }

    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
        errors.push('Семестр должен быть целым числом от 1 до 8');
    }

    if (!description) {
        errors.push('Описание дисциплины обязательно');
    }

    if (errors.length === 0) {
        return next();
    }

    const course = {
        id: req.params.id,
        title,
        teacher,
        credits: creditsValue,
        semester: semesterValue,
        description
    };

    if (req.params.id) {
        const existingCourse = courses.find(item => item.id === Number(req.params.id));

        if (!existingCourse) {
            return next();
        }

        return res.status(400).render('courses/edit', {
            title: 'Редактирование курса',
            errors,
            course: { ...existingCourse, ...course, id: existingCourse.id }
        });
    }

    res.status(400).render('courses/create', {
        title: 'Добавление курса',
        errors,
        course
    });
}

module.exports = validateCourse;
