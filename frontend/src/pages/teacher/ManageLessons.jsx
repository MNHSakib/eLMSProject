import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

const ManageLessons = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [lessons, setLessons] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form / Modal States
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null); // null if creating, ID if editing
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [orderIndex, setOrderIndex] = useState(0);
  const [isFree, setIsFree] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchLessonsAndCourse = async () => {
    try {
      const [cRes, lRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/lessons/course/${courseId}`)
      ]);
      setCourse(cRes.data.data);
      setLessons(lRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load course lessons');
      navigate('/teacher/my-courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessonsAndCourse();
  }, [courseId]);

  const handleOpenCreate = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setDuration('');
    setOrderIndex(lessons.length + 1);
    setIsFree(false);
    setVideoFile(null);
    setPdfFile(null);
    setIsOpen(true);
  };

  const handleOpenEdit = (lesson) => {
    setEditId(lesson.id);
    setTitle(lesson.title);
    setDescription(lesson.description || '');
    setDuration(lesson.duration || '');
    setOrderIndex(lesson.order_index || 0);
    setIsFree(!!lesson.is_free);
    setVideoFile(null);
    setPdfFile(null);
    setIsOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('course_id', courseId);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('duration', duration);
      formData.append('order_index', orderIndex);
      formData.append('is_free', isFree ? 1 : 0);
      
      if (videoFile) formData.append('video', videoFile);
      if (pdfFile) formData.append('pdf', pdfFile);

      if (editId) {
        await api.put(`/lessons/${editId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Lesson updated successfully!');
      } else {
        await api.post('/lessons', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Lesson added successfully!');
      }
      setIsOpen(false);
      fetchLessonsAndCourse();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save lesson');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) return;
    try {
      await api.delete(`/lessons/${id}`);
      toast.success('Lesson deleted successfully');
      fetchLessonsAndCourse();
    } catch (err) {
      toast.error('Failed to delete lesson');
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Manage Lessons</h1>
          <p className="text-sm text-surface-200/50">Course: <strong className="text-white">{course?.title}</strong></p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          Add New Lesson ➕
        </button>
      </div>

      {/* Syllabus Table list */}
      <div className="glass rounded-2xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/5 text-xs font-semibold text-surface-200/50 uppercase">
              <th className="p-4 w-16">Index</th>
              <th className="p-4">Title</th>
              <th className="p-4">Duration</th>
              <th className="p-4">Free Access</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {lessons.length > 0 ? (
              lessons.map((lesson) => (
                <tr key={lesson.id} className="hover:bg-white/2 transition">
                  <td className="p-4 font-mono">{lesson.order_index}</td>
                  <td className="p-4 font-semibold text-white">{lesson.title}</td>
                  <td className="p-4 text-surface-200/60">{lesson.duration || '-'}</td>
                  <td className="p-4">
                    <span className={`badge ${lesson.is_free ? 'badge-success' : 'badge-danger'}`}>
                      {lesson.is_free ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button onClick={() => handleOpenEdit(lesson)} className="btn btn-secondary btn-sm">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(lesson.id)} className="btn btn-danger btn-sm">
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-8 text-center text-surface-200/40 italic">
                  No lessons found. Click "Add New Lesson" to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal Form */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editId ? 'Edit Lesson Details' : 'Add New Lesson'}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="form-label">Lesson Title</label>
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
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Duration</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 15 mins"
                value={duration}
                onChange={e => setDuration(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Order Index</label>
              <input
                type="number"
                className="form-input"
                value={orderIndex}
                onChange={e => setOrderIndex(parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isFreeCheck"
              className="w-4 h-4 rounded accent-primary-500 cursor-pointer"
              checked={isFree}
              onChange={e => setIsFree(e.target.checked)}
            />
            <label htmlFor="isFreeCheck" className="text-sm font-medium text-surface-200 cursor-pointer select-none">
              Is Free Lesson (Non-enrolled users can preview)
            </label>
          </div>

          <div>
            <label className="form-label">Upload Lecture Video (Optional)</label>
            <input
              type="file"
              className="form-input cursor-pointer"
              onChange={e => setVideoFile(e.target.files[0])}
              accept="video/*"
            />
          </div>

          <div>
            <label className="form-label">Upload Reading Material PDF (Optional)</label>
            <input
              type="file"
              className="form-input cursor-pointer"
              onChange={e => setPdfFile(e.target.files[0])}
              accept="application/pdf"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full py-3"
          >
            {submitting ? 'Saving files & updating...' : 'Save Lesson'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageLessons;
