import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loading from '../components/Loading';

const AdminDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        const [coursesRes, enrollmentsRes] = await Promise.all([
          api.get('/courses'),
          api.get('/enrollments')
        ]);
        setCourses(coursesRes.data.courses || []);
        setEnrollments(enrollmentsRes.data.enrollments || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin dashboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <Loading message="Loading admin dashboard..." />;

  const uniqueStudents = new Set(
    enrollments.filter((e) => e.studentId).map((e) => e.studentId._id)
  ).size;
  const availableCoursesCount = courses.filter(
    (c) => c.availability && c.enrolledCount < c.capacity
  ).length;
  const recentEnrollments = enrollments.slice(0, 5);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted-text">
            Overview of courses, seat availability, and student enrollments.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/admin/courses" className="btn btn-primary">
            Manage Courses
          </Link>
          <Link to="/admin/enrollments" className="btn btn-secondary">
            View All Enrollments
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Total Courses</span>
          <strong className="stat-value">{courses.length}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Available Courses</span>
          <strong className="stat-value">{availableCoursesCount}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Enrolled Students</span>
          <strong className="stat-value">{uniqueStudents}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Total Enrollments</span>
          <strong className="stat-value">{enrollments.length}</strong>
        </div>
      </div>

      <div className="card table-wrapper">
        <div className="section-header">
          <h2>Recent Enrollment Records</h2>
          <Link to="/admin/enrollments" className="btn btn-outline btn-sm">
            Manage Enrollments
          </Link>
        </div>

        {recentEnrollments.length === 0 ? (
          <div className="empty-state">
            <p>No student enrollments recorded yet.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Course</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentEnrollments.map((item) => (
                <tr key={item._id}>
                  <td>{item.studentId?.name || 'Unknown'}</td>
                  <td>{item.studentId?.email || '-'}</td>
                  <td>{item.courseId?.title || 'Course deleted'}</td>
                  <td>{new Date(item.enrollmentDate).toLocaleDateString()}</td>
                  <td>
                    <span className="badge badge-available">{item.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card table-wrapper">
        <div className="section-header">
          <h2>Course Availability &amp; Enrollment Counts</h2>
          <Link to="/admin/courses" className="btn btn-outline btn-sm">
            Add / Edit Courses
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="empty-state">
            <p>No courses created yet.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Enrolled / Capacity</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => {
                const isAvailable = course.availability && course.enrolledCount < course.capacity;
                return (
                  <tr key={course._id}>
                    <td>{course.title}</td>
                    <td>{course.category}</td>
                    <td>{course.instructor}</td>
                    <td>
                      {course.enrolledCount} / {course.capacity}
                    </td>
                    <td>
                      <span className={`badge ${isAvailable ? 'badge-available' : 'badge-full'}`}>
                        {isAvailable ? 'Available' : 'Full / Closed'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
