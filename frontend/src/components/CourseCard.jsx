import { Link } from 'react-router-dom';

const CourseCard = ({ course, isEnrolled, onEnroll, enrollingId }) => {
  const seatsLeft = Math.max(0, course.capacity - course.enrolledCount);
  const isFull = seatsLeft === 0 || !course.availability;

  return (
    <div className="card course-card">
      <div className="course-card-header">
        <div className="badge-group">
          <span className="badge badge-category">{course.category}</span>
          {course.level && <span className="badge badge-level">{course.level}</span>}
        </div>
        <span className={`badge ${isFull ? 'badge-full' : 'badge-available'}`}>
          {isFull ? 'Full' : `${seatsLeft} seats left`}
        </span>
      </div>

      <h3 className="course-title">{course.title}</h3>
      <p className="course-description">
        {course.description.length > 120
          ? `${course.description.slice(0, 120)}...`
          : course.description}
      </p>

      <div className="course-meta">
        <span>Instructor: {course.instructor}</span>
        <span>Duration: {course.duration}</span>
        <span>
          Available Seats: {seatsLeft} / {course.capacity}
        </span>
      </div>

      <div className="course-actions">
        <Link to={`/courses/${course._id}`} className="btn btn-secondary">
          View Details
        </Link>

        {onEnroll && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={isEnrolled || isFull || enrollingId === course._id}
            onClick={() => onEnroll(course._id)}
          >
            {isEnrolled
              ? 'Enrolled'
              : enrollingId === course._id
                ? 'Enrolling...'
                : isFull
                  ? 'Course Full'
                  : 'Enroll'}
          </button>
        )}
      </div>
    </div>
  );
};

export default CourseCard;
