const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const { User } = require('../models');

function registrationData(body) {
    return {
        name: typeof body.name === 'string' ? body.name.trim() : '',
        email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    };
}

function regenerateSession(req) {
    return new Promise((resolve, reject) => {
        req.session.regenerate(error => error ? reject(error) : resolve());
    });
}

function saveSession(req) {
    return new Promise((resolve, reject) => {
        req.session.save(error => error ? reject(error) : resolve());
    });
}

function destroySession(req) {
    return new Promise((resolve, reject) => {
        req.session.destroy(error => error ? reject(error) : resolve());
    });
}

exports.showRegisterForm = (req, res) => {
    res.render('auth/register', {
        title: 'Регистрация',
        errors: [],
        formData: { name: '', email: '' }
    });
};

exports.register = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        const formData = registrationData(req.body);

        if (!errors.isEmpty()) {
            return res.status(400).render('auth/register', {
                title: 'Регистрация',
                errors: errors.array().map(error => error.msg),
                formData
            });
        }

        const existingUser = await User.findOne({ where: { email: formData.email } });
        if (existingUser) {
            return res.status(409).render('auth/register', {
                title: 'Регистрация',
                errors: ['Пользователь с таким email уже зарегистрирован'],
                formData
            });
        }

        const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;
        const hashedPassword = await bcrypt.hash(req.body.password, rounds);
        await User.create({
            name: formData.name,
            email: formData.email,
            password: hashedPassword
        });

        res.redirect('/login?registered=1');
    } catch (error) {
        next(error);
    }
};

exports.showLoginForm = (req, res) => {
    res.render('auth/login', {
        title: 'Вход',
        errors: [],
        email: '',
        registered: req.query.registered === '1'
    });
};

exports.login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

        if (!errors.isEmpty()) {
            return res.status(400).render('auth/login', {
                title: 'Вход',
                errors: errors.array().map(error => error.msg),
                email,
                registered: false
            });
        }

        const user = await User.findOne({ where: { email } });
        const passwordMatches = user ? await bcrypt.compare(req.body.password, user.password) : false;

        if (!user || !passwordMatches) {
            return res.status(401).render('auth/login', {
                title: 'Вход',
                errors: ['Неверный email или пароль'],
                email,
                registered: false
            });
        }

        await user.update({ lastLogin: new Date() });
        await regenerateSession(req);

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
        await saveSession(req);

        res.redirect('/profile');
    } catch (error) {
        next(error);
    }
};

exports.logout = async (req, res, next) => {
    try {
        await destroySession(req);
        res.clearCookie('connect.sid');
        res.redirect('/login');
    } catch (error) {
        next(error);
    }
};

exports.showProfile = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.session.user.id, {
            attributes: ['id', 'name', 'email', 'role', 'lastLogin', 'createdAt', 'updatedAt']
        });

        if (!user) {
            await destroySession(req);
            return res.redirect('/login');
        }

        res.render('profile', {
            title: 'Профиль пользователя',
            user
        });
    } catch (error) {
        next(error);
    }
};
