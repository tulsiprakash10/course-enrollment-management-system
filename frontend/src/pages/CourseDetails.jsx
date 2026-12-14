import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

const CourseDetails = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchCourseDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/courses/${id}`);
        setCourse(res.data.course);

        if (isAuthenticated && user?.role === 'student') {
          const myRes = await api.get('/enrollments/my');
          const alreadyEnrolled = (myRes.data.enrollments || []).some(
            (item) => item.courseId?._id === id
          );
          setIsEnrolled(alreadyEnrolled);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetails();
  }, [id, isAuthenticated, user?.role]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setError('');
    setSuccess('');
    setEnrolling(true);

    try {
      await api.post('/enrollments', { courseId: id });
      setSuccess('You have been enrolled in this course!');
      setIsEnrolled(true);
      const updated = await api.get(`/courses/${id}`);
      setCourse(updated.data.course);
    } catch (err) {
      setError(err.response?.data?.message || 'Enrollment failed.');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Loading message="Loading course details..." />;

  if (!course) {
    return (
      <div className="page">
        <div className="alert alert-error">{error || 'Course not found.'}</div>
        <Link to="/student/dashboard" className="btn btn-secondary">
          Back to Courses
        </Link>
      </div>
    );
  }

  const seatsLeft = Math.max(0, course.capacity - course.enrolledCount);
  const isFull = seatsLeft === 0 || !course.availability;

  return (
    <div className="page">
      <Link to="/student/dashboard" className="back-link">
        &larr; Back to Courses
      </Link>

      <div className="card details-card">
        <div className="course-card-header">
          <div className="badge-group">
            <span className="badge badge-category">{course.category}</span>
            {course.level && <span className="badge badge-level">{course.level}</span>}
          </div>
          <span className={`badge ${isFull ? 'badge-full' : 'badge-available'}`}>
            {isFull ? 'Course Full' : `${seatsLeft} Seats Available`}
          </span>
        </div>

        <h1>{course.title}</h1>
        <p className="details-description">{course.description}</p>

        {Array.isArray(course.keywords) && course.keywords.length > 0 && (
          <div className="keywords-list">
            {course.keywords.map((kw) => (
              <span key={kw} className="badge badge-keyword">
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">Instructor</span>
            <strong>{course.instructor}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Duration</span>
            <strong>{course.duration}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Capacity</span>
            <strong>{course.capacity} students</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Available Seats</span>
            <strong>{seatsLeft}</strong>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {user?.role !== 'admin' && (
          <div className="details-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={isEnrolled || isFull || enrolling}
              onClick={handleEnroll}
            >
              {isEnrolled
                ? 'Already Enrolled'
                : enrolling
                  ? 'Enrolling...'
                  : isFull
                    ? 'Course Full'
                    : 'Enroll Now'}
            </button>
            {isEnrolled && (
              <Link to="/my-enrollments" className="btn btn-secondary">
                Go to My Enrollments
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetails;
