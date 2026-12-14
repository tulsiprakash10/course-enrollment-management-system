import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          CourseEnroll
        </Link>

        <nav className="navbar-links">
          <Link to="/" className="nav-link">
            Home
          </Link>

          {!isAuthenticated && (
            <>
              <Link to="/student/dashboard" className="nav-link">
                Courses
              </Link>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === 'student' && (
            <>
              <Link to="/student/dashboard" className="nav-link">
                Browse Courses
              </Link>
              <Link to="/my-enrollments" className="nav-link">
                My Enrollments
              </Link>
              <span className="nav-user">Hi, {user.name}</span>
              <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          )}

          {isAuthenticated && user?.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/admin/courses" className="nav-link">
                Manage Courses
              </Link>
              <Link to="/admin/enrollments" className="nav-link">
                Manage Enrollments
              </Link>
              <span className="nav-user">Admin: {user.name}</span>
              <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
