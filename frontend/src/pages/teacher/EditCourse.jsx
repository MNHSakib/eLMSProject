import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [level, setLevel] = useState('beginner');
  const [status, setStatus] = useState('draft');
  const [duration, setDuration] = useState('');
  const [thumbnail, setThumbnail] = useState(null);
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategoriesAndCourse = async () => {
      try {
        const catRes = await api.get('/categories');
        setCategories(catRes.data.data || []);

        const courseRes = await api.get(`/courses/${id}`);
        const c = courseRes.data.data;
        setTitle(c.title);
        setDescription(c.description);
        setCategoryId(c.category_id || '');
        setLevel(c.level);
        setStatus(c.status);
        setDuration(c.duration || '');
      } catch (err) {
        console.error('Error fetching details:', err);
        toast.error('Failed to load course details');
        navigate('/teacher/my-courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCategoriesAndCourse();
  }, [id, navigate, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category_id', categoryId);
      formData.append('level', level);
      formData.append('status', status);
      formData.append('duration', duration);
      if (thumbnail) {
        formData.append('thumbnail', thumbnail);
      }

      await api.put(`/courses/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Course updated successfully!');
      navigate('/teacher/my-courses');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update course');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="max-w-3xl mx-auto glass p-6 md:p-8 rounded-2xl border border-white/5 shadow-2xl page-enter space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-sans">Edit Course</h1>
        <p className="text-sm text-surface-200/50">Modify course metadata and state management policies</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="form-label">Course Title</label>
          <input
            type="text"
            className="form-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="form-label">Category</label>
            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className="form-select"
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Complexity Level</label>
            <select
              value={level}
              onChange={e => setLevel(e.target.value)}
              className="form-select"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="form-label">Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="form-select animate-pulse-glow"
            >
              <option value="draft">Draft ⚙️</option>
              <option value="published">Published 🚀</option>
              <option value="archived">Archived 🔒</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="form-label">Estimated Duration</label>
            <input
              type="text"
              className="form-input"
              value={duration}
              onChange={e => setDuration(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">Replace Thumbnail Image</label>
            <input
              type="file"
              className="form-input cursor-pointer"
              onChange={e => setThumbnail(e.target.files[0])}
              accept="image/*"
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-secondary w-1/2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-1/2 shadow-lg glow-primary"
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCourse;
