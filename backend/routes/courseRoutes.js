const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
} = require('../controllers/courseController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  validateCourse,
  validateCourseUpdate,
  validateIdParam
} = require('../middleware/validate');

const router = express.Router();

router.get('/', getCourses);
router.get('/:id', validateIdParam('id'), getCourseById);
router.post('/', protect, authorizeRoles('admin'), validateCourse, createCourse);
router.put(
  '/:id',
  protect,
  authorizeRoles('admin'),
  validateIdParam('id'),
  validateCourseUpdate,
  updateCourse
);
router.delete('/:id', protect, authorizeRoles('admin'), validateIdParam('id'), deleteCourse);

module.exports = router;
