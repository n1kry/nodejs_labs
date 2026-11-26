const { Teacher, Course } = require('./index');

async function seedDatabase() {
    const [ivan] = await Teacher.findOrCreate({
        where: { email: 'ivanov@example.com' },
        defaults: {
            name: 'Ivan Ivanov',
            department: 'Informatics',
            academicDegree: 'Doctor'
        }
    });
    const [elena] = await Teacher.findOrCreate({
        where: { email: 'petrova@example.com' },
        defaults: {
            name: 'Elena Petrova',
            department: 'Informatics',
            academicDegree: 'Associate Professor'
        }
    });
    const [alexei] = await Teacher.findOrCreate({
        where: { email: 'smirnov@example.com' },
        defaults: {
            name: 'Alexei Smirnov',
            department: 'Information Systems',
            academicDegree: 'Candidate of Sciences'
        }
    });
    const [maria] = await Teacher.findOrCreate({
        where: { email: 'sokolova@example.com' },
        defaults: {
            name: 'Maria Sokolova',
            department: 'Software Engineering',
            academicDegree: 'Associate Professor'
        }
    });

    if (await Course.count() > 0) {
        return;
    }

    await Course.create({
        title: 'Server-side Programming',
        credits: 5,
        semester: 1,
        description: 'Development of server-side applications using Node.js',
        teacherId: ivan.id
    });
    await Course.create({
        title: 'Frontend Development',
        credits: 4,
        semester: 2,
        description: 'Creating responsive user interfaces with HTML, CSS and JavaScript',
        teacherId: elena.id
    });
    await Course.create({
        title: 'Database Systems',
        credits: 6,
        semester: 3,
        description: 'Relational database design, SQL and data normalization',
        teacherId: alexei.id
    });
    await Course.create({
        title: 'Web Application Security',
        credits: 5,
        semester: 4,
        description: 'Authentication, authorization and protection against common web vulnerabilities',
        teacherId: ivan.id
    });
    await Course.create({
        title: 'Software Engineering',
        credits: 4,
        semester: 5,
        description: 'Software development methodologies, testing and project maintenance',
        teacherId: maria.id
    });
}

module.exports = seedDatabase;
