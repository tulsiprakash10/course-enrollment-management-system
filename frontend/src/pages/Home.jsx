import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="page">
      <section className="hero card">
        <span className="badge badge-category">BTIN331 • Backend Development Practical</span>
        <h1>Course Enrollment Management System</h1>
        <p className="hero-subtitle">
          Browse available academic and technical courses, view detailed syllabus information, and
          manage your course enrollments in one simple platform.
        </p>

        <div className="hero-actions">
          <Link to="/student/dashboard" className="btn btn-primary">
            Browse Courses
          </Link>

          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-outline">
                Register as Student
              </Link>
            </>
          ) : (
            <Link
              to={user?.role === 'admin' ? '/admin/dashboard' : '/my-enrollments'}
              className="btn btn-secondary"
            >
              {user?.role === 'admin' ? 'Go to Admin Dashboard' : 'View My Enrollments'}
            </Link>
          )}
        </div>
      </section>

      <section className="features-grid">
        <div className="card">
          <h3>For Students</h3>
          <p>
            Search courses by title or category, check real-time seat availability, enroll in
            courses, and cancel enrollments anytime.
          </p>
        </div>
        <div className="card">
          <h3>For Administrators</h3>
          <p>
            Create, update, and remove courses, monitor seat capacity, and review all student
            enrollment records from a unified dashboard.
          </p>
        </div>
        <div className="card">
          <h3>Secure Role-Based Access</h3>
          <p>
            Powered by bcrypt password hashing, JWT authentication, and protected Express
            middleware for student and admin roles.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
