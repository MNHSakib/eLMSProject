import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

const ManageCategories = () => {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal / Form states
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null); // null if creating, ID if editing
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCategoriesList = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
      toast.error('Failed to load category listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategoriesList();
  }, []);

  const handleOpenCreate = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setIcon('🌐');
    setIsOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditId(cat.id);
    setName(cat.name);
    setDescription(cat.description || '');
    setIcon(cat.icon || '🌐');
    setIsOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!name) return;
    setSubmitting(true);
    try {
      if (editId) {
        await api.put(`/categories/${editId}`, { name, description, icon });
        toast.success('Category updated successfully');
      } else {
        await api.post('/categories', { name, description, icon });
        toast.success('Category created successfully');
      }
      setIsOpen(false);
      fetchCategoriesList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? Courses belonging to this category will be updated to uncategorized.')) {
      return;
    }
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted successfully');
      fetchCategoriesList();
    } catch (err) {
      toast.error('Failed to delete category');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Manage Categories</h1>
          <p className="text-sm text-surface-200/50">Organize courses by tags or taxonomy classifications</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          Create Category ➕
        </button>
      </div>

      {/* Grid of categories list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="glass p-6 rounded-2xl border border-white/5 flex justify-between items-start gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{cat.icon || '🌐'}</span>
                <h3 className="text-lg font-bold text-white">{cat.name}</h3>
              </div>
              <p className="text-sm text-surface-200/60 line-clamp-2">{cat.description || 'No description'}</p>
              <span className="badge badge-primary">{cat.course_count || 0} active courses</span>
            </div>
            
            <div className="flex flex-col gap-2">
              <button onClick={() => handleOpenEdit(cat)} className="text-xs text-primary-400 font-semibold hover:underline text-left">
                Edit
              </button>
              <button onClick={() => handleDeleteCategory(cat.id)} className="text-xs text-danger-400 font-semibold hover:underline text-left">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form editor */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editId ? 'Edit Category' : 'Create Category'}>
        <form onSubmit={handleSaveCategory} className="space-y-5">
          <div>
            <label className="form-label">Category Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Machine Learning"
              required
            />
          </div>

          <div>
            <label className="form-label">Icon / Emoji</label>
            <input
              type="text"
              className="form-input"
              value={icon}
              onChange={e => setIcon(e.target.value)}
              placeholder="e.g. 📊, 🌐, 💻"
            />
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Provide context for this learning track..."
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3">
            {submitting ? 'Saving...' : 'Save Category'}
          </button>
        </form>
      </Modal>

    </div>
  );
};

export default ManageCategories;
