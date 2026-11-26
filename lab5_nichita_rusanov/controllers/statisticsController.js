const { sequelize, Teacher, Course } = require('../models');

exports.showStatistics = async (req, res, next) => {
    try {
        const [totalTeachers, totalCourses, coursesBySemester, coursesByTeacher] = await Promise.all([
            Teacher.count(),
            Course.count(),
            Course.findAll({
                attributes: [
                    'semester',
                    [sequelize.fn('COUNT', sequelize.col('Course.id')), 'courseCount']
                ],
                group: ['semester'],
                order: [['semester', 'ASC']]
            }),
            Teacher.findAll({
                attributes: {
                    include: [[sequelize.fn('COUNT', sequelize.col('Courses.id')), 'courseCount']]
                },
                include: [{ model: Course, attributes: [] }],
                group: ['Teacher.id'],
                order: [['name', 'ASC']]
            })
        ]);

        const mostActiveTeacher = coursesByTeacher.length > 0
            ? coursesByTeacher.reduce((current, teacher) =>
                Number(teacher.get('courseCount')) > Number(current.get('courseCount')) ? teacher : current
            )
            : null;

        res.render('statistics', {
            title: 'Статистика',
            totalTeachers,
            totalCourses,
            coursesBySemester,
            coursesByTeacher,
            mostActiveTeacher
        });
    } catch (error) {
        next(error);
    }
};
