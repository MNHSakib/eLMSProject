import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import CourseCard from '../../components/common/CourseCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const TeacherMyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses/teacher/my-courses');
      setCourses(res.data.data || []);
    } catch (err) {
      console.error('Error fetching teacher courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course? All lessons, quizzes, and assignments will be deleted.')) {
      return;
    }
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success('Course deleted successfully');
      setCourses(prev => prev.filter(c => c.id !== courseId));
    } catch (err) {
      toast.error('Failed to delete course');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 page-enter">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-sans">Manage Courses</h1>
          <p className="text-sm text-surface-200/50">Edit your existing courses, check stats, and control syllabus updates</p>
        </div>
        <Link to="/teacher/create-course" className="btn btn-primary">
          Create Course ➕
        </Link>
      </div>

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <div key={course.id} className="glass-card flex flex-col justify-between">
              
              {/* Course Card core */}
              <div className="relative">
                <CourseCard course={course} />
              </div>

              {/* Action Buttons Panel */}
              <div className="p-5 pt-0 border-t border-white/5 bg-white/2 rounded-b-2xl flex flex-wrap gap-2 justify-between items-center">
                <div className="flex gap-2 w-full pt-4">
                  <Link 
                    to={`/teacher/edit-course/${course.id}`} 
                    className="btn btn-secondary btn-sm flex-1 text-xs justify-center"
                  >
                    ⚙️ Details
                  </Link>
                  <Link 
                    to={`/teacher/manage-lessons/${course.id}`} 
                    className="btn btn-secondary btn-sm flex-1 text-xs justify-center"
                  >
                    📖 Lessons
                  </Link>
                </div>
                <div className="flex gap-2 w-full">
                  <Link 
                    to={`/teacher/manage-assignments/${course.id}`} 
                    className="btn btn-secondary btn-sm flex-1 text-xs justify-center"
                  >
                    ✍️ Homework
                  </Link>
                  <Link 
                    to={`/teacher/manage-quizzes/${course.id}`} 
                    className="btn btn-secondary btn-sm flex-1 text-xs justify-center"
                  >
                    ⏱️ Quizzes
                  </Link>
                </div>
                <button
                  onClick={() => handleDeleteCourse(course.id)}
                  className="btn btn-danger btn-sm w-full mt-2 justify-center text-xs"
                >
                  🗑️ Delete Course
                </button>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <EmptyState 
          icon="📚"
          title="No courses created yet" 
          message="Create your first course to begin adding content." 
          action={
            <Link to="/teacher/create-course" className="btn btn-primary">
              Create Course Now
            </Link>
          }
        />
      )}
    </div>
  );
};

export default TeacherMyCourses;
