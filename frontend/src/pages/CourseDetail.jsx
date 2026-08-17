import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        const res = await api.get(`/courses/${id}`);
        setCourse(res.data.data);
        
        if (user && user.role === 'student') {
          const enrollCheck = await api.get(`/enrollments/check/${id}`);
          setEnrolled(enrollCheck.data.enrolled);
        }
      } catch (err) {
        console.error('Error fetching course:', err);
        toast.error('Failed to load course details');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseDetails();
  }, [id, user, toast]);

  const handleEnroll = async () => {
    if (!user) {
      toast.info('Please login to enroll in this course');
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      toast.error('Only students can enroll in courses');
      return;
    }
    setActionLoading(true);
    try {
      await api.post('/enrollments', { course_id: id });
      setEnrolled(true);
      toast.success('Successfully enrolled!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to enroll');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!course) return <div className="text-center py-16">Course not found</div>;

  return (
    <div className="space-y-8 page-enter">
      {/* Hero Header */}
      <div className="glass p-8 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col md:flex-row gap-8 items-center">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -z-10" />

        <div className="w-full md:w-1/3 aspect-video md:aspect-square rounded-xl overflow-hidden bg-surface-800 border border-white/10">
          {course.thumbnail ? (
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full gradient-primary flex items-center justify-center text-6xl">📚</div>
          )}
        </div>

        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-primary">{course.level}</span>
            {course.category_name && <span className="badge badge-info">{course.category_name}</span>}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold font-sans">{course.title}</h1>
          <p className="text-surface-200/70">{course.description}</p>
          
          <div className="flex flex-wrap gap-6 text-sm text-surface-200/50 pt-2">
            <div>👨‍🏫 Instructor: <span className="text-white font-medium">{course.teacher_name || 'Expert'}</span></div>
            {course.duration && <div>⏱️ Duration: <span className="text-white font-medium">{course.duration}</span></div>}
            <div>🎓 Enrolled: <span className="text-white font-medium">{course.student_count || 0} students</span></div>
          </div>

          <div className="pt-4">
            {enrolled ? (
              <Link to={`/student/course-learn/${id}`} className="btn btn-success px-8 shadow-lg glow-success">
                Start Learning 🚀
              </Link>
            ) : (
              <button 
                onClick={handleEnroll} 
                disabled={actionLoading}
                className="btn btn-primary px-8 shadow-lg glow-primary"
              >
                {actionLoading ? 'Enrolling...' : 'Enroll Course'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Curriculum / Lessons */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-sans">Course Curriculum</h2>
        <div className="space-y-3">
          {course.lessons && course.lessons.length > 0 ? (
            course.lessons.map((lesson, idx) => (
              <div key={lesson.id} className="glass p-5 rounded-xl border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center font-semibold text-sm">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold">{lesson.title}</h3>
                    {lesson.duration && <span className="text-xs text-surface-200/50">⏱️ {lesson.duration}</span>}
                  </div>
                </div>
                <div>
                  {enrolled || lesson.is_free ? (
                    <span className="badge badge-success">Available</span>
                  ) : (
                    <span className="badge badge-warning">🔒 Locked</span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-surface-200/50">No lessons uploaded yet for this course.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
