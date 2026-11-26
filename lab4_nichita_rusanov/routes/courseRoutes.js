const express = require('express');
const courseController = require('../controllers/courseController');
const { validateCourse } = require('../middleware/validateData');

const router = express.Router();

router.get('/', courseController.redirectToCourses);
router.get('/courses', courseController.listCourses);
router.get('/courses/new', courseController.showCreateForm);
router.post('/courses', validateCourse, courseController.createCourse);
router.get('/courses/:id', courseController.showCourse);
router.get('/courses/:id/edit', courseController.showEditForm);
router.post('/courses/:id/edit', validateCourse, courseController.updateCourse);
router.post('/courses/:id/delete', courseController.deleteCourse);

module.exports = router;
