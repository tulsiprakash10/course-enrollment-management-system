import { useEffect, useState } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';

const ManageEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchEnrollments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/enrollments');
      setEnrollments(res.data.enrollments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enrollment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this student enrollment?')) return;

    setError('');
    setSuccess('');
    try {
      await api.delete(`/enrollments/${id}`);
      setSuccess('Enrollment cancelled successfully.');
      setEnrollments((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel enrollment.');
    }
  };

  if (loading) return <Loading message="Loading all enrollment records..." />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Manage Enrollments</h1>
          <p className="muted-text">View and manage all student course enrollment records.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {enrollments.length === 0 ? (
        <div className="empty-state card">
          <h3>No enrollment records</h3>
          <p>Students have not enrolled in any courses yet.</p>
        </div>
      ) : (
        <div className="card table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Student Email</th>
                <th>Course Title</th>
                <th>Instructor</th>
                <th>Enrolled Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((item) => (
                <tr key={item._id}>
                  <td>{item.studentId?.name || 'Unknown'}</td>
                  <td>{item.studentId?.email || '-'}</td>
                  <td>{item.courseId?.title || 'Course deleted'}</td>
                  <td>{item.courseId?.instructor || '-'}</td>
                  <td>{new Date(item.enrollmentDate).toLocaleDateString()}</td>
                  <td>
                    <span className="badge badge-available">{item.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(item._id)}
                    >
                      Remove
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

export default ManageEnrollments;
