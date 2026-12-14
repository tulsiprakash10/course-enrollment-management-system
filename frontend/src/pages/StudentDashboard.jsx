import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';

const DEFAULT_CATEGORIES = [
  'All',
  'Technology',
  'AI & ML',
  'Data Science',
  'Security',
  'Cloud Computing',
  'Development',
  'Design',
  'Programming',
  'Computer Science',
  'Artificial Intelligence',
  'Marketing'
];

const StudentDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async (searchQuery = search, activeCategory = category) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (activeCategory !== 'All') params.category = activeCategory;

      const coursesRes = await api.get('/courses', { params });
      setCourses(coursesRes.data.courses || []);

      if (isAuthenticated && user?.role === 'student') {
        const myRes = await api.get('/enrollments/my');
        const ids = new Set(
          (myRes.data.enrollments || [])
            .filter((item) => item.courseId)
            .map((item) => item.courseId._id)
        );
        setEnrolledCourseIds(ids);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(search, category);
  }, [category, isAuthenticated, user?.role]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData(search, category);
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    fetchData('', 'All');
  };

  const handleEnroll = async (courseId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setError('');
    setSuccess('');
    setEnrollingId(courseId);

    try {
      await api.post('/enrollments', { courseId });
      setSuccess('Successfully enrolled in the course!');
      await fetchData(search, category);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to enroll in course.');
    } finally {
      setEnrollingId(null);
    }
  };

  const dynamicCategories = courses.map((c) => c.category).filter(Boolean);
  const categories = [...new Set([...DEFAULT_CATEGORIES, ...dynamicCategories])];
  const availableCoursesCount = courses.filter(
    (c) => c.availability && c.enrolledCount < c.capacity
  ).length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{isAuthenticated ? `Welcome, ${user?.name}` : 'Available Courses'}</h1>
          <p className="muted-text">
            Browse available courses, search by topic or keyword, and enroll with one click.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Available Courses</span>
          <strong className="stat-value">{availableCoursesCount}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Showing Courses</span>
          <strong className="stat-value">{courses.length}</strong>
        </div>
        {isAuthenticated && user?.role === 'student' && (
          <div className="card stat-card">
            <span className="stat-label">My Enrolled Courses</span>
            <strong className="stat-value">{enrolledCourseIds.size}</strong>
          </div>
        )}
      </div>

      <form onSubmit={handleSearchSubmit} className="search-bar card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, keyword (Python, React, Figma, SQL), instructor, or level..."
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {(search || category !== 'All') && (
          <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
            Clear
          </button>
        )}
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <Loading message="Loading courses..." />
      ) : courses.length === 0 ? (
        <div className="empty-state card">
          <h3>No courses found</h3>
          <p>Try adjusting your search keyword or category filter.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              isEnrolled={enrolledCourseIds.has(course._id)}
              onEnroll={user?.role !== 'admin' ? handleEnroll : null}
              enrollingId={enrollingId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
