const express = require('express');
const courseController = require('../controllers/courseController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const { courseValidation } = require('../middleware/validation');

const router = express.Router();

router.get('/', courseController.redirectToCourses);
router.get('/courses', courseController.listCourses);
router.get('/courses/new', isAuthenticated, isAdmin, courseController.showCreateForm);
router.post('/courses', isAuthenticated, isAdmin, courseValidation, courseController.createCourse);
router.get('/courses/:id', courseController.showCourse);
router.get('/courses/:id/edit', isAuthenticated, isAdmin, courseController.showEditForm);
router.post('/courses/:id/edit', isAuthenticated, isAdmin, courseValidation, courseController.updateCourse);
router.post('/courses/:id/delete', isAuthenticated, isAdmin, courseController.deleteCourse);

module.exports = router;
