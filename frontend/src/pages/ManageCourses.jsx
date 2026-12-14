import { useEffect, useState } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';

const initialForm = {
  title: '',
  description: '',
  instructor: '',
  duration: '',
  category: '',
  level: 'Beginner',
  keywords: '',
  capacity: 30,
  availability: true
};

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/courses');
      setCourses(res.data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    const payload = {
      ...form,
      keywords: form.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      capacity: Number(form.capacity)
    };

    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, payload);
        setSuccess('Course updated successfully.');
      } else {
        await api.post('/courses', payload);
        setSuccess('Course created successfully.');
      }
      resetForm();
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      duration: course.duration,
      category: course.category,
      level: course.level || 'Beginner',
      keywords: Array.isArray(course.keywords) ? course.keywords.join(', ') : '',
      capacity: course.capacity,
      availability: course.availability
    });
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course and its enrollments?')) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      await api.delete(`/courses/${courseId}`);
      setSuccess('Course deleted successfully.');
      if (editingId === courseId) {
        resetForm();
      }
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Manage Courses</h1>
          <p className="muted-text">Add new courses, update existing details, or remove courses.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card form-card">
        <h2>{editingId ? 'Edit Course' : 'Add New Course'}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label htmlFor="title">Course Title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Backend Development"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g., Technology"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="level">Level</label>
            <select id="level" name="level" value={form.level} onChange={handleChange}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="keywords">Keywords (comma-separated)</label>
            <input
              id="keywords"
              name="keywords"
              value={form.keywords}
              onChange={handleChange}
              placeholder="e.g., Python, SQL, API"
            />
          </div>

          <div className="form-group">
            <label htmlFor="instructor">Instructor</label>
            <input
              id="instructor"
              name="instructor"
              value={form.instructor}
              onChange={handleChange}
              placeholder="e.g., Prof. Mehta"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="duration">Duration</label>
            <input
              id="duration"
              name="duration"
              value={form.duration}
              onChange={handleChange}
              placeholder="e.g., 8 weeks"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="capacity">Capacity</label>
            <input
              id="capacity"
              name="capacity"
              type="number"
              min="1"
              value={form.capacity}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group checkbox-group">
            <label htmlFor="availability">
              <input
                id="availability"
                name="availability"
                type="checkbox"
                checked={form.availability}
                onChange={handleChange}
              />
              Course Available for Enrollment
            </label>
          </div>

          <div className="form-group full-width">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
              placeholder="Brief course syllabus and objectives..."
              required
            />
          </div>

          <div className="form-actions full-width">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Update Course' : 'Add Course'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card table-wrapper">
        <h2>All Courses ({courses.length})</h2>
        {loading ? (
          <Loading message="Loading courses..." />
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <p>No courses available. Add your first course above.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Duration</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td>{course.title}</td>
                  <td>{course.category}</td>
                  <td>{course.instructor}</td>
                  <td>{course.duration}</td>
                  <td>
                    {course.enrolledCount} / {course.capacity}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        course.availability && course.enrolledCount < course.capacity
                          ? 'badge-available'
                          : 'badge-full'
                      }`}
                    >
                      {course.availability && course.enrolledCount < course.capacity
                        ? 'Available'
                        : 'Full / Closed'}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleEdit(course)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(course._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageCourses;
