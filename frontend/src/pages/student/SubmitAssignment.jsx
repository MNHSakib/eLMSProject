import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const SubmitAssignment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [assignment, setAssignment] = useState(null);
  const [file, setFile] = useState(null);
  const [comment, setComment] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        // Find assignment by filtering courses or querying course content
        // For simplicity, let's fetch course assignment details using general endpoints or course-based details.
        // Wait, the API routes show: GET /api/assignments/course/:courseId to fetch assignments.
        // But since we only have the assignment id parameter here, how do we get the single assignment detail?
        // Let's call /api/assignments/course/:courseId or write custom code.
        // Wait! Let's examine assignmentRoutes.js:
        // router.get('/course/:courseId', protect, getCourseAssignments);
        // It does not have GET /api/assignments/:id.
        // But we can fetch it by querying the course endpoint if we know the courseId, or we can look up the assignment details.
        // Wait, in CourseLearn page:
        // <Link to={`/student/assignment/${assignment.id}`} ... />
        // Let's pass courseId as a query parameter or get course assignments list and filter by ID.
        // Let's look up how `SubmitAssignment.jsx` can find the assignment.
        // We can pass courseId in state, or look up from route or let the user choose.
        // To be extremely safe and robust, let's check the query parameters or route state.
        // Better yet: we can fetch the list of assignments for a course if we have the courseId.
        // Let's check if we can query courseId.
        // Let's write a lookup where we first fetch the student's courses, then fetch all assignments to find the matching one.
        // Or even simpler, the URL can have `?courseId=X`.
        const urlParams = new URLSearchParams(window.location.search);
        const courseId = urlParams.get('courseId');
        
        if (courseId) {
          const res = await api.get(`/assignments/course/${courseId}`);
          const found = res.data.data.find(a => a.id === parseInt(id));
          setAssignment(found);
        } else {
          // If no courseId is provided, we can fetch all enrolled courses and find the assignment
          const enrolledCourses = await api.get('/enrollments/my-courses');
          let foundAssign = null;
          for (let c of enrolledCourses.data.data) {
            const res = await api.get(`/assignments/course/${c.id}`);
            const found = res.data.data.find(a => a.id === parseInt(id));
            if (found) {
              foundAssign = found;
              break;
            }
          }
          setAssignment(foundAssign);
        }
      } catch (err) {
        console.error('Error fetching assignment details:', err);
        toast.error('Failed to load assignment details');
      } finally {
        setLoading(false);
      }
    };
    fetchAssignment();
  }, [id, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please upload a file');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('submission', file);
      formData.append('comment', comment);

      await api.post(`/assignments/${id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Assignment submitted successfully!');
      navigate(-1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!assignment) return <div className="text-center py-16">Assignment not found</div>;

  return (
    <div className="max-w-2xl mx-auto glass p-6 md:p-8 rounded-2xl border border-white/5 shadow-2xl page-enter space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-sans">{assignment.title}</h1>
        <p className="text-sm text-surface-200/50 mt-1">
          ⏱️ Deadline: {new Date(assignment.deadline).toLocaleString()}
        </p>
      </div>

      <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-sm space-y-2">
        <h3 className="font-semibold text-white">Instructions</h3>
        <p className="text-surface-200/70">{assignment.description}</p>
        
        {assignment.file_url && (
          <div className="pt-3">
            <a 
              href={assignment.file_url} 
              target="_blank" 
              rel="noreferrer" 
              className="btn btn-secondary btn-sm"
            >
              📄 Download Question/Reference File
            </a>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="form-label">Upload File</label>
          <input
            type="file"
            className="form-input cursor-pointer"
            onChange={e => setFile(e.target.files[0])}
            required
          />
          <p className="text-xs text-surface-200/40 mt-1.5">
            Allowed file types: PDF, Word, TXT, ZIP, RAR. Max file size: 50MB.
          </p>
        </div>

        <div>
          <label className="form-label">Submission Comments (Optional)</label>
          <textarea
            className="form-textarea"
            placeholder="Add comments or notes for your teacher..."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        </div>

        <div className="flex gap-4">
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
            {submitting ? 'Submitting...' : 'Upload & Submit 🏁'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmitAssignment;
