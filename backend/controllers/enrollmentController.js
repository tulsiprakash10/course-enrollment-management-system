const { readData, writeData, withLock, generateId } = require('../utils/fileStorage');

const populateEnrollment = (enrollment, coursesMap, usersMap) => {
  const course = coursesMap.get(enrollment.courseId);
  const student = usersMap.get(enrollment.studentId);

  return {
    ...enrollment,
    courseId: course
      ? {
          _id: course._id,
          title: course.title,
          description: course.description,
          instructor: course.instructor,
          duration: course.duration,
          category: course.category,
          level: course.level || 'Beginner',
          keywords: course.keywords || [],
          capacity: course.capacity,
          enrolledCount: course.enrolledCount,
          availability: course.availability
        }
      : null,
    studentId: student
      ? {
          _id: student._id,
          name: student.name,
          email: student.email,
          role: student.role
        }
      : null
  };
};

// @desc    Enroll logged-in student in a course
// @route   POST /api/enrollments
// @access  Private (Student only)
const enrollInCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user._id;

    const result = await withLock(async () => {
      const courses = await readData('courses');
      const enrollments = await readData('enrollments');
      const users = await readData('users');

      const courseIndex = courses.findIndex((c) => c._id === courseId);
      if (courseIndex === -1) {
        return { status: 404, message: 'Course not found' };
      }

      const duplicate = enrollments.find(
        (e) => e.studentId === studentId && e.courseId === courseId
      );
      if (duplicate) {
        return { status: 409, message: 'You are already enrolled in this course' };
      }

      const course = courses[courseIndex];
      if (!course.availability || course.enrolledCount >= course.capacity) {
        return { status: 409, message: 'Course is full or currently unavailable' };
      }

      course.enrolledCount += 1;
      if (course.enrolledCount >= course.capacity) {
        course.availability = false;
      }
      courses[courseIndex] = course;

      const newEnrollment = {
        _id: generateId(),
        studentId,
        courseId,
        enrollmentDate: new Date().toISOString(),
        status: 'enrolled'
      };
      enrollments.push(newEnrollment);

      await writeData('courses', courses);
      await writeData('enrollments', enrollments);

      const coursesMap = new Map(courses.map((c) => [c._id, c]));
      const usersMap = new Map(users.map((u) => [u._id, u]));

      return {
        status: 201,
        enrollment: populateEnrollment(newEnrollment, coursesMap, usersMap)
      };
    });

    if (result.status !== 201) {
      return res.status(result.status).json({
        success: false,
        message: result.message
      });
    }

    res.status(201).json({
      success: true,
      message: 'Enrolled in course successfully',
      enrollment: result.enrollment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in student's enrollments
// @route   GET /api/enrollments/my
// @access  Private (Student)
const getMyEnrollments = async (req, res, next) => {
  try {
    const [enrollments, courses, users] = await Promise.all([
      readData('enrollments'),
      readData('courses'),
      readData('users')
    ]);

    const coursesMap = new Map(courses.map((c) => [c._id, c]));
    const usersMap = new Map(users.map((u) => [u._id, u]));

    const myEnrollments = enrollments
      .filter((e) => e.studentId === req.user._id)
      .sort((a, b) => new Date(b.enrollmentDate) - new Date(a.enrollmentDate))
      .map((e) => populateEnrollment(e, coursesMap, usersMap));

    res.status(200).json({
      success: true,
      count: myEnrollments.length,
      enrollments: myEnrollments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enrollments
// @route   GET /api/enrollments
// @access  Private (Admin only)
const getAllEnrollments = async (req, res, next) => {
  try {
    const [enrollments, courses, users] = await Promise.all([
      readData('enrollments'),
      readData('courses'),
      readData('users')
    ]);

    const coursesMap = new Map(courses.map((c) => [c._id, c]));
    const usersMap = new Map(users.map((u) => [u._id, u]));

    const populated = enrollments
      .sort((a, b) => new Date(b.enrollmentDate) - new Date(a.enrollmentDate))
      .map((e) => populateEnrollment(e, coursesMap, usersMap));

    res.status(200).json({
      success: true,
      count: populated.length,
      enrollments: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an enrollment (owner student or admin)
// @route   DELETE /api/enrollments/:id
// @access  Private (Student owner or Admin)
const cancelEnrollment = async (req, res, next) => {
  try {
    const result = await withLock(async () => {
      const enrollments = await readData('enrollments');
      const enrollment = enrollments.find((e) => e._id === req.params.id);

      if (!enrollment) {
        return { status: 404, message: 'Enrollment record not found' };
      }

      const isOwner = enrollment.studentId === req.user._id;
      const isAdmin = req.user.role === 'admin';

      if (!isOwner && !isAdmin) {
        return { status: 403, message: 'Forbidden: You can only cancel your own enrollment' };
      }

      const updatedEnrollments = enrollments.filter((e) => e._id !== req.params.id);
      const courses = await readData('courses');
      const courseIndex = courses.findIndex((c) => c._id === enrollment.courseId);

      if (courseIndex !== -1) {
        const course = courses[courseIndex];
        course.enrolledCount = Math.max(0, course.enrolledCount - 1);
        course.availability = course.enrolledCount < course.capacity;
        courses[courseIndex] = course;
        await writeData('courses', courses);
      }

      await writeData('enrollments', updatedEnrollments);
      return { status: 200 };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({
        success: false,
        message: result.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Enrollment cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  enrollInCourse,
  getMyEnrollments,
  getAllEnrollments,
  cancelEnrollment
};
