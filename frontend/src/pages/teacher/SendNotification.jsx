import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

const SendNotification = () => {
  const toast = useToast();

  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('course'); // 'course' or 'direct'
  
  // Course Announcement Form
  const [courseId, setCourseId] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseMsg, setCourseMsg] = useState('');
  const [courseType, setCourseType] = useState('info');

  // Direct Message Form
  const [userId, setUserId] = useState('');
  const [directTitle, setDirectTitle] = useState('');
  const [directMsg, setDirectMsg] = useState('');
  const [directType, setDirectType] = useState('info');
  const [students, setStudents] = useState([]); // list for selector
  const [searchEmail, setSearchEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchTeacherCourses = async () => {
      try {
        const res = await api.get('/courses/teacher/my-courses');
        setCourses(res.data.data || []);
      } catch (err) {
        console.error('Failed to load courses:', err);
      }
    };
    fetchTeacherCourses();
  }, []);

  const handleSearchStudent = async () => {
    if (!searchEmail) return;
    try {
      // Find students via admin/user listings or custom search
      // Let's call /api/admin/users?role=student&search=searchEmail
      // Wait, can teachers call /api/admin/users? No, adminRoutes has `authorize('admin')`.
      // Let's check userController: getProfile, updateProfile, changePassword, getGrades.
      // Wait, is there a general user search?
      // Let's check routes/userRoutes.js: no, it has profile, change-password, and grades.
      // So if a teacher wants to message a student directly, how does the teacher specify the student?
      // In the database or assignment submissions, we get student_id.
      // So we can let the teacher type in the Student ID directly, or search within the student submissions of their courses.
      // Let's make a selector list populated from all students enrolled across the teacher's courses!
      // This is extremely smart because it only shows actual students of the teacher.
      // Let's collect student list from courses.
      // Wait, let's fetch all submissions across all courses to build a unique list of students!
      let allStudents = [];
      const studentMap = new Map();

      for (let c of courses) {
        try {
          const assignRes = await api.get(`/assignments/course/${c.id}`);
          for (let assign of assignRes.data.data) {
            const subRes = await api.get(`/assignments/${assign.id}/submissions`);
            for (let sub of subRes.data.data) {
              if (!studentMap.has(sub.student_id)) {
                studentMap.set(sub.student_id, {
                  id: sub.student_id,
                  name: sub.student_name,
                  email: sub.student_email
                });
              }
            }
          }
        } catch (e) {
          // ignore error for courses with no assignments
        }
      }
      setStudents(Array.from(studentMap.values()));
    } catch (err) {
      console.error('Error loading enrolled student list:', err);
    }
  };

  useEffect(() => {
    if (courses.length > 0) {
      handleSearchStudent();
    }
  }, [courses]);

  const handleSendCourseNotification = async (e) => {
    e.preventDefault();
    if (!courseId || !courseTitle || !courseMsg) {
      toast.error('Please enter all fields');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/notifications/course/${courseId}`, {
        title: courseTitle,
        message: courseMsg,
        type: courseType
      });
      toast.success('Course announcement sent successfully!');
      setCourseTitle('');
      setCourseMsg('');
    } catch (err) {
      toast.error('Failed to send announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendDirectNotification = async (e) => {
    e.preventDefault();
    if (!userId || !directTitle || !directMsg) {
      toast.error('Please select a student and fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/notifications', {
        user_id: parseInt(userId),
        title: directTitle,
        message: directMsg,
        type: directType
      });
      toast.success('Direct alert sent successfully!');
      setDirectTitle('');
      setDirectMsg('');
    } catch (err) {
      toast.error('Failed to send alert');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto glass p-6 md:p-8 rounded-2xl border border-white/5 shadow-2xl page-enter space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-sans">Announcements & Alerts</h1>
        <p className="text-sm text-surface-200/50">Send real-time alerts to courses or individual students</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/5 pb-3">
        <button
          onClick={() => setActiveTab('course')}
          className={`pb-2 font-bold text-sm transition ${activeTab === 'course' ? 'text-primary-400 border-b-2 border-primary-500' : 'text-surface-200/50 hover:text-white'}`}
        >
          Course-Wide Broadcast 📢
        </button>
        <button
          onClick={() => setActiveTab('direct')}
          className={`pb-2 font-bold text-sm transition ${activeTab === 'direct' ? 'text-primary-400 border-b-2 border-primary-500' : 'text-surface-200/50 hover:text-white'}`}
        >
          Direct Student Message 💬
        </button>
      </div>

      {/* Course broadcast form */}
      {activeTab === 'course' && (
        <form onSubmit={handleSendCourseNotification} className="space-y-6 animate-fade-in">
          <div>
            <label className="form-label">Select Course</label>
            <select
              value={courseId}
              onChange={e => setCourseId(e.target.value)}
              className="form-select"
              required
            >
              <option value="">Choose Course</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Notification Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Schedule update or Quiz reminder"
                value={courseTitle}
                onChange={e => setCourseTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Priority Type</label>
              <select
                value={courseType}
                onChange={e => setCourseType(e.target.value)}
                className="form-select"
              >
                <option value="info">Information ℹ️</option>
                <option value="success">Success ✓</option>
                <option value="warning">Warning ⚠️</option>
                <option value="error">Critical 🚨</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Announcement Message</label>
            <textarea
              className="form-textarea"
              placeholder="Write the notification details here..."
              value={courseMsg}
              onChange={e => setCourseMsg(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full py-3 shadow-lg glow-primary"
          >
            {submitting ? 'Sending Broadcast...' : 'Broadcast to Course Students'}
          </button>
        </form>
      )}

      {/* Direct alert form */}
      {activeTab === 'direct' && (
        <form onSubmit={handleSendDirectNotification} className="space-y-6 animate-fade-in">
          <div>
            <label className="form-label">Select Student User</label>
            <select
              value={userId}
              onChange={e => setUserId(e.target.value)}
              className="form-select"
              required
            >
              <option value="">Choose Student</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Notification Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Direct feedback or Homework correction"
                value={directTitle}
                onChange={e => setDirectTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Alert Type</label>
              <select
                value={directType}
                onChange={e => setDirectType(e.target.value)}
                className="form-select"
              >
                <option value="info">Information ℹ️</option>
                <option value="success">Success ✓</option>
                <option value="warning">Warning ⚠️</option>
                <option value="error">Critical 🚨</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Message Details</label>
            <textarea
              className="form-textarea"
              placeholder="Write direct message details here..."
              value={directMsg}
              onChange={e => setDirectMsg(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full py-3 shadow-lg glow-primary"
          >
            {submitting ? 'Sending Message...' : 'Send Direct Student Alert'}
          </button>
        </form>
      )}

    </div>
  );
};

export default SendNotification;
