import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

const ManageAssignments = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modals / Selection States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmissionsOpen, setIsSubmissionsOpen] = useState(false);
  const [isGradeOpen, setIsGradeOpen] = useState(false);

  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Create Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [maxMarks, setMaxMarks] = useState(100);
  const [file, setFile] = useState(null);

  // Grade Form States
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchCourseData = async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/assignments/course/${courseId}`)
      ]);
      setCourse(cRes.data.data);
      setAssignments(aRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load assignments');
      navigate('/teacher/my-courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('course_id', courseId);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('deadline', deadline);
      formData.append('max_marks', maxMarks);
      if (file) {
        formData.append('assignment', file);
      }

      await api.post('/assignments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Assignment created successfully!');
      setIsCreateOpen(false);
      
      // Reset
      setTitle('');
      setDescription('');
      setDeadline('');
      setMaxMarks(100);
      setFile(null);

      fetchCourseData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenSubmissions = async (assignment) => {
    setSelectedAssignment(assignment);
    setLoading(true);
    try {
      const res = await api.get(`/assignments/${assignment.id}/submissions`);
      setSubmissions(res.data.data || []);
      setIsSubmissionsOpen(true);
    } catch (err) {
      toast.error('Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGrade = (submission) => {
    setSelectedSubmission(submission);
    setGrade(submission.grade || '');
    setFeedback(submission.feedback || '');
    setIsGradeOpen(true);
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/assignments/submissions/${selectedSubmission.id}/grade`, {
        grade: parseFloat(grade),
        feedback
      });
      toast.success('Submission graded successfully!');
      setIsGradeOpen(false);
      
      // Refresh submissions list
      const res = await api.get(`/assignments/${selectedAssignment.id}/submissions`);
      setSubmissions(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save grade');
    }
  };

  if (loading && assignments.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Manage Homework Assignments</h1>
          <p className="text-sm text-surface-200/50">Course: <strong className="text-white">{course?.title}</strong></p>
        </div>
        <button onClick={() => setIsCreateOpen(true)} className="btn btn-primary">
          Create Assignment ➕
        </button>
      </div>

      {/* Assignments list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {assignments.length > 0 ? (
          assignments.map((item) => (
            <div key={item.id} className="glass p-6 rounded-2xl border border-white/5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <span className="badge badge-primary">Max Marks: {item.max_marks}</span>
                </div>
                <p className="text-sm text-surface-200/60 line-clamp-3">{item.description}</p>
                <div className="text-xs text-surface-200/40 space-y-1">
                  <p>⏱️ Deadline: {new Date(item.deadline).toLocaleString()}</p>
                  {item.file_url && (
                    <a href={item.file_url} target="_blank" rel="noreferrer" className="text-primary-400 font-semibold hover:underline block">
                      📁 Download Reference Material
                    </a>
                  )}
                </div>
              </div>

              <button onClick={() => handleOpenSubmissions(item)} className="btn btn-secondary w-full justify-center">
                📋 View Student Submissions
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-12 glass rounded-2xl">
            <p className="text-surface-200/50">No assignments created yet.</p>
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Assignment">
        <form onSubmit={handleCreateAssignment} className="space-y-5">
          <div>
            <label className="form-label">Assignment Title</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">Instructions / Description</label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Deadline</label>
              <input
                type="datetime-local"
                className="form-input"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Max Marks</label>
              <input
                type="number"
                className="form-input"
                value={maxMarks}
                onChange={e => setMaxMarks(parseInt(e.target.value) || 100)}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-label">Upload Template/Reference file (Optional)</label>
            <input
              type="file"
              className="form-input cursor-pointer"
              onChange={e => setFile(e.target.files[0])}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3">
            {submitting ? 'Creating Assignment...' : 'Publish Assignment'}
          </button>
        </form>
      </Modal>

      {/* Submissions Modal list */}
      <Modal isOpen={isSubmissionsOpen} onClose={() => setIsSubmissionsOpen(false)} title={`Submissions for: ${selectedAssignment?.title}`} size="lg">
        <div className="space-y-4">
          {submissions.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-white/5 border-b border-white/5 text-surface-200/50 uppercase text-[11px] font-bold">
                    <th className="p-4">Student</th>
                    <th className="p-4">Submitted At</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Grade</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {submissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-white/2 transition">
                      <td className="p-4">
                        <div className="font-semibold text-white">{sub.student_name}</div>
                        <div className="text-xs text-surface-200/40">{sub.student_email}</div>
                      </td>
                      <td className="p-4 text-xs text-surface-200/60">
                        {new Date(sub.submitted_at).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className={`badge ${sub.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-white">
                        {sub.grade !== null ? `${sub.grade} / ${selectedAssignment.max_marks}` : '-'}
                      </td>
                      <td className="p-4 text-right flex justify-end gap-2">
                        <a href={sub.file_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm text-xs">
                          Download File 📄
                        </a>
                        <button onClick={() => handleOpenGrade(sub)} className="btn btn-primary btn-sm text-xs">
                          {sub.status === 'graded' ? 'Re-Grade' : 'Grade'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-8 text-surface-200/40 italic">No student submissions received yet.</p>
          )}
        </div>
      </Modal>

      {/* Grading Modal Form */}
      <Modal isOpen={isGradeOpen} onClose={() => setIsGradeOpen(false)} title={`Grading: ${selectedSubmission?.student_name}`}>
        <form onSubmit={handleSaveGrade} className="space-y-5">
          {selectedSubmission?.comment && (
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1">
              <span className="font-semibold text-primary-400">Student Comment:</span>
              <p className="text-surface-200/70">{selectedSubmission.comment}</p>
            </div>
          )}

          <div>
            <label className="form-label">Grade / Score (Max: {selectedAssignment?.max_marks})</label>
            <input
              type="number"
              className="form-input"
              value={grade}
              onChange={e => setGrade(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">Teacher Feedback / Notes</label>
            <textarea
              className="form-textarea"
              placeholder="Good job! Or mention points of improvement..."
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary w-full py-3">
            Save Grade & Notify Student ✓
          </button>
        </form>
      </Modal>

    </div>
  );
};

export default ManageAssignments;
