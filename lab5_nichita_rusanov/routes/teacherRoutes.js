const express = require('express');
const teacherController = require('../controllers/teacherController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const { teacherValidation } = require('../middleware/validation');

const router = express.Router();

router.get('/teachers', teacherController.listTeachers);
router.get('/teachers/new', isAuthenticated, isAdmin, teacherController.showCreateForm);
router.post('/teachers', isAuthenticated, isAdmin, teacherValidation, teacherController.createTeacher);
router.get('/teachers/:id', teacherController.showTeacher);
router.get('/teachers/:id/edit', isAuthenticated, isAdmin, teacherController.showEditForm);
router.post('/teachers/:id/edit', isAuthenticated, isAdmin, teacherValidation, teacherController.updateTeacher);
router.post('/teachers/:id/delete', isAuthenticated, isAdmin, teacherController.deleteTeacher);

module.exports = router;
