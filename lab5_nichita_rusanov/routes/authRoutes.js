const express = require('express');
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../middleware/validation');

const router = express.Router();

router.get('/register', authController.showRegisterForm);
router.post('/register', registerValidation, authController.register);
router.get('/login', authController.showLoginForm);
router.post('/login', loginValidation, authController.login);
router.post('/logout', isAuthenticated, authController.logout);
router.get('/profile', isAuthenticated, authController.showProfile);

module.exports = router;
