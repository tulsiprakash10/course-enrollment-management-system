const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { ensureDataFiles } = require('./utils/fileStorage');
const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');

dotenv.config();

const app = express();

// Core middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((u) => u.trim()) : '*',
    credentials: true
  })
);
app.use(express.json());
app.use(logger);

// Health check endpoints
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Course Enrollment Management System API is running (JSON Storage)'
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    storage: 'json-file',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// 404 and centralized error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await ensureDataFiles();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} with JSON file storage`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
