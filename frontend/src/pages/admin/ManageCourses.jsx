import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import CourseCard from '../../components/common/CourseCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';

const AdminManageCourses = () => {
  const toast = useToast();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchAllCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses', {
        params: {
          search,
          page,
          limit: 12,
          status: 'all' // Backend getCourses has status, but by default it limits to published unless specified.
        }
      });
      setCourses(res.data.data || []);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to load courses:', err);
      toast.error('Failed to load course list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllCourses();
  }, [search, page]);

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course? This will remove all files, lessons, student enrollments, assignments, and grades associated with it.')) {
      return;
    }
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Course deleted successfully');
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      toast.error('Failed to delete course');
    }
  };

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Manage Courses</h1>
          <p className="text-sm text-surface-200/50">Audit and manage all courses published on the platform</p>
        </div>
        <div className="w-full sm:max-w-xs">
          <input
            type="text"
            className="form-input text-sm"
            placeholder="🔍 Search title/description..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {loading && courses.length === 0 ? (
        <LoadingSpinner />
      ) : courses.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <div key={course.id} className="relative group">
                <CourseCard course={course} />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDeleteCourse(course.id)}
                    className="btn btn-danger btn-sm text-xs shadow-lg"
                  >
                    🗑️ Delete Course
                  </button>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} pages={totalPages} onPageChange={setPage} />
        </>
      ) : (
        <EmptyState title="No Courses Found" message="Try searching for a different keyword." />
      )}
    </div>
  );
};

export default AdminManageCourses;
