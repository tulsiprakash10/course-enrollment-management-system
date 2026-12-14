import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loading from '../components/Loading';

const MyEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchEnrollments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/enrollments/my');
      setEnrollments(res.data.enrollments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your enrollments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleCancel = async (enrollmentId) => {
    if (!window.confirm('Are you sure you want to cancel this enrollment?')) {
      return;
    }

    setError('');
    setSuccess('');
    setCancellingId(enrollmentId);
    try {
      await api.delete(`/enrollments/${enrollmentId}`);
      setSuccess('Enrollment cancelled successfully.');
      setEnrollments((prev) => prev.filter((item) => item._id !== enrollmentId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel enrollment.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <Loading message="Loading your enrollments..." />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Enrollments</h1>
          <p className="muted-text">Manage your active course enrollments.</p>
        </div>
        <Link to="/student/dashboard" className="btn btn-primary">
          Browse More Courses
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {enrollments.length === 0 ? (
        <div className="empty-state card">
          <h3>No enrollments yet</h3>
          <p>Explore available courses and enroll to see them listed here.</p>
          <Link to="/student/dashboard" className="btn btn-primary">
            Explore Courses
          </Link>
        </div>
      ) : (
        <div className="table-wrapper card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Instructor</th>
                <th>Duration</th>
                <th>Enrolled Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((item) => (
                <tr key={item._id}>
                  <td>
                    {item.courseId ? (
                      <Link to={`/courses/${item.courseId._id}`} className="table-link">
                        {item.courseId.title}
                      </Link>
                    ) : (
                      'Course removed'
                    )}
                  </td>
                  <td>{item.courseId?.instructor || '-'}</td>
                  <td>{item.courseId?.duration || '-'}</td>
                  <td>{new Date(item.enrollmentDate).toLocaleDateString()}</td>
                  <td>
                    <span className="badge badge-available">{item.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={cancellingId === item._id}
                      onClick={() => handleCancel(item._id)}
                    >
                      {cancellingId === item._id ? 'Cancelling...' : 'Cancel Enrollment'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyEnrollments;
