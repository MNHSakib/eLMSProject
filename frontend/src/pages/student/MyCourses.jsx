import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import CourseCard from '../../components/common/CourseCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/enrollments/my-courses');
        setCourses(res.data.data || []);
      } catch (err) {
        console.error('Error fetching my courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-3xl font-bold font-sans">My Courses</h1>
        <p className="text-sm text-surface-200/50">Your active learning programs</p>
      </div>

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <EmptyState 
          icon="📚"
          title="No enrolled courses" 
          message="Join courses from our catalog to see them here." 
        />
      )}
    </div>
  );
};

export default MyCourses;
