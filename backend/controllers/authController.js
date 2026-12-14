const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { readData, writeData, withLock, generateId } = require('../utils/fileStorage');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const result = await withLock(async () => {
      const users = await readData('users');
      const existingUser = users.find((u) => u.email === normalizedEmail);

      if (existingUser) {
        return { conflict: true };
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // Public registration always creates a student account
      const newUser = {
        _id: generateId(),
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'student',
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      await writeData('users', users);
      return { user: newUser };
    });

    if (result.conflict) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    const { user } = result;
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user (student or admin)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const users = await readData('users');
    const user = users.find((u) => u.email === normalizedEmail);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe
};
