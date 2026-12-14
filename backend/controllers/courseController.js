const { readData, writeData, withLock, generateId } = require('../utils/fileStorage');

const normalizeKeywords = (keywords) => {
  if (Array.isArray(keywords)) {
    return keywords.map((k) => String(k).trim()).filter(Boolean);
  }
  if (typeof keywords === 'string') {
    return keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
  }
  return [];
};

// @desc    Get all courses (with optional search and category filters)
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    let courses = await readData('courses');

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      courses = courses.filter((c) => {
        const keywordsList = normalizeKeywords(c.keywords).map((k) => k.toLowerCase());
        const matchesKeyword = keywordsList.some((k) => k.includes(term));

        return (
          (c.title || '').toLowerCase().includes(term) ||
          (c.description || '').toLowerCase().includes(term) ||
          (c.instructor || '').toLowerCase().includes(term) ||
          (c.category || '').toLowerCase().includes(term) ||
          (c.level || '').toLowerCase().includes(term) ||
          matchesKeyword
        );
      });
    }

    if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
      const targetCategory = category.trim().toLowerCase();
      courses = courses.filter((c) => (c.category || '').toLowerCase() === targetCategory);
    }

    courses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course details
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res, next) => {
  try {
    const courses = await readData('courses');
    const course = courses.find((c) => c._id === req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      course
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Admin only)
const createCourse = async (req, res, next) => {
  try {
    const {
      title,
      description,
      instructor,
      duration,
      category,
      level,
      keywords,
      capacity,
      availability
    } = req.body;

    const course = await withLock(async () => {
      const courses = await readData('courses');
      const newCourse = {
        _id: generateId(),
        title: title.trim(),
        description: description.trim(),
        instructor: instructor.trim(),
        duration: duration.trim(),
        category: category.trim(),
        level: level && typeof level === 'string' && level.trim() ? level.trim() : 'Beginner',
        keywords: normalizeKeywords(keywords),
        capacity: Number(capacity),
        enrolledCount: 0,
        availability: availability !== undefined ? Boolean(availability) : true,
        createdAt: new Date().toISOString()
      };

      courses.push(newCourse);
      await writeData('courses', courses);
      return newCourse;
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update course details
// @route   PUT /api/courses/:id
// @access  Private (Admin only)
const updateCourse = async (req, res, next) => {
  try {
    const {
      title,
      description,
      instructor,
      duration,
      category,
      level,
      keywords,
      capacity,
      availability
    } = req.body;

    const result = await withLock(async () => {
      const courses = await readData('courses');
      const index = courses.findIndex((c) => c._id === req.params.id);

      if (index === -1) {
        return { notFound: true };
      }

      const course = courses[index];

      if (capacity !== undefined && Number(capacity) < course.enrolledCount) {
        return {
          badRequest: `Capacity cannot be less than currently enrolled students (${course.enrolledCount})`
        };
      }

      if (title !== undefined) course.title = title.trim();
      if (description !== undefined) course.description = description.trim();
      if (instructor !== undefined) course.instructor = instructor.trim();
      if (duration !== undefined) course.duration = duration.trim();
      if (category !== undefined) course.category = category.trim();
      if (level !== undefined && typeof level === 'string' && level.trim()) {
        course.level = level.trim();
      }
      if (keywords !== undefined) {
        course.keywords = normalizeKeywords(keywords);
      }
      if (capacity !== undefined) course.capacity = Number(capacity);

      if (availability !== undefined) {
        course.availability = availability && course.enrolledCount < course.capacity;
      } else {
        course.availability = course.enrolledCount < course.capacity;
      }

      courses[index] = course;
      await writeData('courses', courses);
      return { course };
    });

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (result.badRequest) {
      return res.status(400).json({
        success: false,
        message: result.badRequest
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      course: result.course
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a course and its enrollments
// @route   DELETE /api/courses/:id
// @access  Private (Admin only)
const deleteCourse = async (req, res, next) => {
  try {
    const result = await withLock(async () => {
      const courses = await readData('courses');
      const exists = courses.some((c) => c._id === req.params.id);

      if (!exists) {
        return { notFound: true };
      }

      const updatedCourses = courses.filter((c) => c._id !== req.params.id);
      const enrollments = await readData('enrollments');
      const updatedEnrollments = enrollments.filter((e) => e.courseId !== req.params.id);

      await writeData('courses', updatedCourses);
      await writeData('enrollments', updatedEnrollments);
      return { deleted: true };
    });

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
};
