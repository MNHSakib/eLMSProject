import React, { useState, useEffect } from 'react';
import api from '../services/api';
import CourseCard from '../components/common/CourseCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data.data || []);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch courses with filters
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const params = {
          search,
          category,
          level,
          page,
          limit: 12
        };
        // Clean empty parameters
        Object.keys(params).forEach(key => {
          if (!params[key]) delete params[key];
        });

        const res = await api.get('/courses', { params });
        setCourses(res.data.data || []);
        setTotalPages(res.data.pagination?.pages || 1);
      } catch (err) {
        console.error('Error fetching courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [search, category, level, page]);

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Browse Courses</h1>
          <p className="text-sm text-surface-200/50">Discover a wide array of learning paths</p>
        </div>
        
        {/* Search bar */}
        <div className="w-full md:max-w-xs">
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Search courses..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="form-label">Category</label>
          <select 
            value={category} 
            onChange={e => { setCategory(e.target.value); setPage(1); }} 
            className="form-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Level</label>
          <select 
            value={level} 
            onChange={e => { setLevel(e.target.value); setPage(1); }} 
            className="form-select"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      {/* Course List */}
      {loading ? (
        <LoadingSpinner />
      ) : courses.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          <Pagination page={page} pages={totalPages} onPageChange={setPage} />
        </>
      ) : (
        <EmptyState title="No Courses Found" message="Try searching for a different keyword or adjusting the filters." />
      )}
    </div>
  );
};

export default Courses;
