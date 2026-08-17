import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import CourseCard from '../../components/common/CourseCard';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/enrollments/my-courses');
        setCourses(res.data.data || []);
      } catch (err) {
        console.error('Error fetching student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const totalCourses = courses.length;
  const completedCourses = courses.filter(c => Number(c.progress) >= 100).length;
  const avgProgress = totalCourses > 0 
    ? (courses.reduce((sum, c) => sum + Number(c.progress), 0) / totalCourses).toFixed(1) 
    : 0;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-3xl font-bold font-sans">Student Dashboard</h1>
        <p className="text-sm text-surface-200/50">Track your learning progress and upcoming tests</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard icon="📚" label="Enrolled Courses" value={totalCourses} color="primary" />
        <StatCard icon="⚡" label="Average Progress" value={`${avgProgress}%`} color="accent" />
        <StatCard icon="🏆" label="Completed Courses" value={completedCourses} color="success" />
      </div>

      {/* Enrolled Courses */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-sans">My Current Learning</h2>
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 6).map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <EmptyState 
            icon="🎓"
            title="Start your learning journey" 
            message="You haven't enrolled in any courses yet. Browse our catalog and start today." 
          />
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
