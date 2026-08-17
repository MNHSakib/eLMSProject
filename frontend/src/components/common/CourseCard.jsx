import { Link } from 'react-router-dom';

const CourseCard = ({ course, showEnroll = false, onEnroll }) => {
  const levelColors = {
    beginner: 'badge-success',
    intermediate: 'badge-warning',
    advanced: 'badge-danger'
  };

  return (
    <div className="glass-card overflow-hidden group">
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full gradient-primary flex items-center justify-center">
            <span className="text-4xl">📚</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`badge ${levelColors[course.level] || 'badge-primary'}`}>
            {course.level}
          </span>
        </div>
        {course.category_name && (
          <div className="absolute top-3 right-3">
            <span className="badge badge-info">{course.category_name}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <Link to={`/courses/${course.id}`}>
          <h3 className="text-lg font-semibold text-surface-100 mb-2 line-clamp-2 hover:text-primary-400 transition-colors">
            {course.title}
          </h3>
        </Link>
        <p className="text-surface-200/60 text-sm line-clamp-2 mb-4">
          {course.description}
        </p>

        {/* Meta */}
        <div className="flex items-center justify-between text-sm text-surface-200/50">
          <div className="flex items-center gap-1.5">
            <span>👤</span>
            <span>{course.teacher_name || 'Unknown'}</span>
          </div>
          <div className="flex items-center gap-3">
            {course.lesson_count !== undefined && (
              <span className="flex items-center gap-1">📖 {course.lesson_count}</span>
            )}
            {course.student_count !== undefined && (
              <span className="flex items-center gap-1">🎓 {course.student_count}</span>
            )}
          </div>
        </div>

        {/* Progress bar if enrolled */}
        {course.progress !== undefined && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-surface-200/60 mb-1">
              <span>Progress</span>
              <span>{Number(course.progress).toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-surface-700 rounded-full overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-all duration-500"
                style={{ width: `${course.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Enroll button */}
        {showEnroll && (
          <button onClick={() => onEnroll?.(course.id)} className="btn btn-primary w-full mt-4">
            Enroll Now
          </button>
        )}
      </div>
    </div>
  );
};

export default CourseCard;
