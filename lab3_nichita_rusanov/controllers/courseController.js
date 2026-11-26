const courses = require('../models/courseModel');

function findCourse(id) {
    return courses.find(course => course.id === Number(id));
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

exports.listCourses = (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
    let filteredCourses = courses;

    if (search) {
        const normalizedSearch = search.toLowerCase();
        filteredCourses = filteredCourses.filter(course =>
            course.title.toLowerCase().includes(normalizedSearch) ||
            course.teacher.toLowerCase().includes(normalizedSearch)
        );
    }

    if (semester) {
        filteredCourses = filteredCourses.filter(course => course.semester === Number(semester));
    }

    res.render('courses/index', {
        title: 'Учебные курсы',
        courses: filteredCourses,
        search,
        semester
    });
};

exports.showCourse = (req, res) => {
    const course = findCourse(req.params.id);

    if (!course) {
        return renderNotFound(req, res);
    }

    res.render('courses/details', {
        title: course.title,
        course
    });
};

exports.showCreateForm = (req, res) => {
    res.render('courses/create', {
        title: 'Добавление курса',
        errors: [],
        course: {
            title: '',
            teacher: '',
            credits: '',
            semester: '',
            description: ''
        }
    });
};

exports.createCourse = (req, res) => {
    const nextId = courses.length > 0
        ? Math.max(...courses.map(course => course.id)) + 1
        : 1;

    const course = {
        id: nextId,
        title: req.body.title.trim(),
        teacher: req.body.teacher.trim(),
        credits: Number(req.body.credits),
        semester: Number(req.body.semester),
        description: req.body.description.trim()
    };

    courses.push(course);
    res.redirect('/courses');
};

exports.showEditForm = (req, res) => {
    const course = findCourse(req.params.id);

    if (!course) {
        return renderNotFound(req, res);
    }

    res.render('courses/edit', {
        title: 'Редактирование курса',
        errors: [],
        course
    });
};

exports.updateCourse = (req, res) => {
    const course = findCourse(req.params.id);

    if (!course) {
        return renderNotFound(req, res);
    }

    course.title = req.body.title.trim();
    course.teacher = req.body.teacher.trim();
    course.credits = Number(req.body.credits);
    course.semester = Number(req.body.semester);
    course.description = req.body.description.trim();

    res.redirect(`/courses/${course.id}`);
};

exports.deleteCourse = (req, res) => {
    const courseIndex = courses.findIndex(course => course.id === Number(req.params.id));

    if (courseIndex === -1) {
        return renderNotFound(req, res);
    }

    courses.splice(courseIndex, 1);
    res.redirect('/courses');
};
