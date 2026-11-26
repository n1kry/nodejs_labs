const { body } = require('express-validator');

const registerValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Имя обязательно').bail()
        .isLength({ min: 2 }).withMessage('Имя должно содержать минимум два символа'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email обязателен').bail()
        .isEmail().withMessage('Введите корректный email')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Пароль обязателен').bail()
        .isLength({ min: 6 }).withMessage('Пароль должен содержать минимум шесть символов'),
    body('confirmPassword')
        .notEmpty().withMessage('Подтверждение пароля обязательно').bail()
        .custom((value, { req }) => value === req.body.password).withMessage('Пароли не совпадают')
];

const loginValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email обязателен').bail()
        .isEmail().withMessage('Введите корректный email')
        .normalizeEmail(),
    body('password').notEmpty().withMessage('Пароль обязателен')
];

const teacherValidation = [
    body('name').trim().notEmpty().withMessage('Имя преподавателя обязательно'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email обязателен').bail()
        .isEmail().withMessage('Введите корректный email')
        .normalizeEmail(),
    body('department').trim().notEmpty().withMessage('Кафедра обязательна'),
    body('academicDegree').trim().notEmpty().withMessage('Учёная степень обязательна')
];

const courseValidation = [
    body('title').trim().notEmpty().withMessage('Название дисциплины обязательно'),
    body('credits')
        .notEmpty().withMessage('Количество кредитов обязательно').bail()
        .isInt({ min: 1 }).withMessage('Количество кредитов должно быть положительным целым числом'),
    body('semester')
        .notEmpty().withMessage('Семестр обязателен').bail()
        .isInt({ min: 1, max: 8 }).withMessage('Семестр должен быть целым числом от 1 до 8'),
    body('description').trim().notEmpty().withMessage('Описание дисциплины обязательно'),
    body('teacherId')
        .notEmpty().withMessage('Выберите преподавателя').bail()
        .isInt({ min: 1 }).withMessage('Выберите преподавателя')
];

module.exports = {
    registerValidation,
    loginValidation,
    teacherValidation,
    courseValidation
};
