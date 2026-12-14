const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name is required and must be at least 2 characters'
    });
  }

  if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password is required and must be at least 6 characters'
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Password is required'
    });
  }

  next();
};

const validateCourse = (req, res, next) => {
  const { title, description, instructor, duration, category, capacity } = req.body;

  const requiredFields = { title, description, instructor, duration, category };
  for (const [field, value] of Object.entries(requiredFields)) {
    if (!value || typeof value !== 'string' || !value.trim()) {
      return res.status(400).json({
        success: false,
        message: `Course ${field} is required`
      });
    }
  }

  const parsedCapacity = Number(capacity);
  if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
    return res.status(400).json({
      success: false,
      message: 'Course capacity must be a positive integer (at least 1)'
    });
  }

  next();
};

const validateCourseUpdate = (req, res, next) => {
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
  const textFields = { title, description, instructor, duration, category };

  let hasAnyField = false;
  for (const [field, value] of Object.entries(textFields)) {
    if (value !== undefined) {
      hasAnyField = true;
      if (typeof value !== 'string' || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `Course ${field} cannot be empty`
        });
      }
    }
  }

  if (level !== undefined) {
    hasAnyField = true;
    if (typeof level !== 'string' || !level.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course level cannot be empty'
      });
    }
  }

  if (keywords !== undefined) {
    hasAnyField = true;
    if (!Array.isArray(keywords) && typeof keywords !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Keywords must be an array or comma-separated string'
      });
    }
  }

  if (capacity !== undefined) {
    hasAnyField = true;
    const parsedCapacity = Number(capacity);
    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Course capacity must be a positive integer (at least 1)'
      });
    }
  }

  if (availability !== undefined) {
    hasAnyField = true;
    if (typeof availability !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Availability must be a boolean value'
      });
    }
  }

  if (!hasAnyField) {
    return res.status(400).json({
      success: false,
      message: 'Please provide at least one field to update'
    });
  }

  next();
};

const validateEnrollment = (req, res, next) => {
  const { courseId } = req.body;

  if (!courseId || typeof courseId !== 'string' || !courseId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'A valid courseId is required'
    });
  }

  next();
};

const validateIdParam = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!id || typeof id !== 'string' || !id.trim()) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${paramName} parameter`
    });
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateCourse,
  validateCourseUpdate,
  validateEnrollment,
  validateIdParam
};
