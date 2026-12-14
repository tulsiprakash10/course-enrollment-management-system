const express = require('express');
const {
  enrollInCourse,
  getMyEnrollments,
  getAllEnrollments,
  cancelEnrollment
} = require('../controllers/enrollmentController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { validateEnrollment, validateIdParam } = require('../middleware/validate');

const router = express.Router();

router.post('/', protect, authorizeRoles('student'), validateEnrollment, enrollInCourse);
router.get('/my', protect, authorizeRoles('student'), getMyEnrollments);
router.get('/', protect, authorizeRoles('admin'), getAllEnrollments);
router.delete(
  '/:id',
  protect,
  authorizeRoles('student', 'admin'),
  validateIdParam('id'),
  cancelEnrollment
);

module.exports = router;
