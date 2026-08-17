import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import CourseCard from '../../components/common/CourseCard';
import EmptyState from '../../components/common/EmptyState';

const TeacherDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacherStats = async () => {
      try {
        const res = await api.get('/courses/teacher/my-courses');
        setCourses(res.data.data || []);
      } catch (err) {
        console.error('Error loading teacher stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherStats();
  }, []);

  const totalCourses = courses.length;
  const totalStudents = courses.reduce((sum, c) => sum + Number(c.student_count || 0), 0);
  const totalLessons = courses.reduce((sum, c) => sum + Number(c.lesson_count || 0), 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Instructor Dashboard</h1>
          <p className="text-sm text-surface-200/50">Manage your virtual classroom and course performance</p>
        </div>
        <Link to="/teacher/create-course" className="btn btn-primary shadow-lg glow-primary">
          Create New Course ➕
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard icon="📚" label="Total Courses" value={totalCourses} color="primary" />
        <StatCard icon="🎓" label="Enrolled Students" value={totalStudents} color="success" />
        <StatCard icon="📖" label="Published Lessons" value={totalLessons} color="accent" />
      </div>

      {/* Courses List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-sans">My Courses</h2>
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 6).map(course => (
              <div key={course.id} className="relative">
                <CourseCard course={course} />
                <div className="absolute top-3 right-3 flex gap-2">
                  <Link to={`/teacher/edit-course/${course.id}`} className="btn btn-secondary btn-sm bg-surface-900/90 text-xs py-1 px-2 border-white/10">
                    ⚙️ Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState 
            icon="🎓"
            title="Create your first course" 
            message="Get started by creating a course to upload lessons, assign homeworks, and run quizzes." 
            action={
              <Link to="/teacher/create-course" className="btn btn-primary">
                Create Course Now
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
