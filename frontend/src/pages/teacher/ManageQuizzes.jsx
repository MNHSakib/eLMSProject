import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

const ManageQuizzes = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modal / UI toggles
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  // Quiz Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeLimit, setTimeLimit] = useState(30); // minutes
  const [totalMarks, setTotalMarks] = useState(10);
  
  // MCQ Questions creator list
  const [questions, setQuestions] = useState([
    { question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A', marks: 1 }
  ]);

  const fetchQuizzesAndCourse = async () => {
    try {
      const [cRes, qRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/quizzes/course/${courseId}`)
      ]);
      setCourse(cRes.data.data);
      setQuizzes(qRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load course quizzes');
      navigate('/teacher/my-courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzesAndCourse();
  }, [courseId]);

  const handleAddQuestionField = () => {
    setQuestions(prev => [
      ...prev,
      { question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A', marks: 1 }
    ]);
  };

  const handleRemoveQuestionField = (idx) => {
    setQuestions(prev => prev.filter((_, i) => i !== idx));
  };

  const handleQuestionChange = (idx, field, val) => {
    setQuestions(prev => 
      prev.map((q, i) => i === idx ? { ...q, [field]: val } : q)
    );
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (questions.length === 0) {
      toast.error('A quiz must have at least one question');
      return;
    }
    setSubmitting(true);
    try {
      // Calculate total marks as sum of questions marks
      const calculatedTotalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 1), 0);

      await api.post('/quizzes', {
        course_id: parseInt(courseId),
        title,
        description,
        time_limit: parseInt(timeLimit),
        total_marks: calculatedTotalMarks,
        questions
      });

      toast.success('Quiz created successfully!');
      setIsCreateOpen(false);

      // Reset
      setTitle('');
      setDescription('');
      setTimeLimit(30);
      setQuestions([{ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A', marks: 1 }]);

      fetchQuizzesAndCourse();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenResults = async (quiz) => {
    setSelectedQuiz(quiz);
    setLoading(true);
    try {
      const res = await api.get(`/quizzes/${quiz.id}/results`);
      setResults(res.data.data || []);
      setIsResultsOpen(true);
    } catch (err) {
      toast.error('Failed to load quiz results');
    } finally {
      setLoading(false);
    }
  };

  if (loading && quizzes.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Manage Quizzes</h1>
          <p className="text-sm text-surface-200/50">Course: <strong className="text-white">{course?.title}</strong></p>
        </div>
        <button onClick={() => setIsCreateOpen(true)} className="btn btn-primary">
          Create MCQ Quiz ➕
        </button>
      </div>

      {/* Quizzes List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quizzes.length > 0 ? (
          quizzes.map((quiz) => (
            <div key={quiz.id} className="glass p-6 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="text-lg font-bold text-white">{quiz.title}</h3>
                  <span className="badge badge-primary">{quiz.time_limit} Mins</span>
                </div>
                <p className="text-sm text-surface-200/60 line-clamp-3">{quiz.description}</p>
                <div className="text-xs text-surface-200/40">
                  <p>⏱️ Marks Limit: {quiz.total_marks}</p>
                  <p>📚 Created: {new Date(quiz.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <button onClick={() => handleOpenResults(quiz)} className="btn btn-secondary w-full justify-center">
                📊 View Student Attempt Results
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-12 glass rounded-2xl">
            <p className="text-surface-200/50">No quizzes created yet for this course.</p>
          </div>
        )}
      </div>

      {/* Create Quiz Modal Form */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create MCQ Quiz" size="lg">
        <form onSubmit={handleCreateQuiz} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Quiz Title</label>
              <input
                type="text"
                className="form-input"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Time Limit (Minutes)</label>
              <input
                type="number"
                className="form-input"
                value={timeLimit}
                onChange={e => setTimeLimit(parseInt(e.target.value) || 30)}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {/* Dynamic Questions Creator Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-bold text-white">MCQ Question Items</h3>
              <button type="button" onClick={handleAddQuestionField} className="btn btn-secondary btn-sm">
                Add Question Item ➕
              </button>
            </div>

            <div className="space-y-6 max-h-96 overflow-y-auto pr-2">
              {questions.map((q, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/2 space-y-4 relative">
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestionField(idx)}
                    className="absolute top-3 right-3 text-xs text-danger-400 hover:underline"
                  >
                    Remove 🗑️
                  </button>

                  <div>
                    <label className="form-label text-xs">Question {idx + 1}</label>
                    <input
                      type="text"
                      className="form-input text-sm"
                      placeholder="e.g. What is the output of 2 + 2?"
                      value={q.question_text}
                      onChange={e => handleQuestionChange(idx, 'question_text', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label text-xs">Option A</label>
                      <input
                        type="text"
                        className="form-input text-sm"
                        value={q.option_a}
                        onChange={e => handleQuestionChange(idx, 'option_a', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">Option B</label>
                      <input
                        type="text"
                        className="form-input text-sm"
                        value={q.option_b}
                        onChange={e => handleQuestionChange(idx, 'option_b', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label text-xs">Option C</label>
                      <input
                        type="text"
                        className="form-input text-sm"
                        value={q.option_c}
                        onChange={e => handleQuestionChange(idx, 'option_c', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">Option D</label>
                      <input
                        type="text"
                        className="form-input text-sm"
                        value={q.option_d}
                        onChange={e => handleQuestionChange(idx, 'option_d', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label text-xs">Correct Answer Option</label>
                      <select
                        value={q.correct_answer}
                        onChange={e => handleQuestionChange(idx, 'correct_answer', e.target.value)}
                        className="form-select text-sm"
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label text-xs">Marks/Score Weight</label>
                      <input
                        type="number"
                        className="form-input text-sm"
                        value={q.marks}
                        onChange={e => handleQuestionChange(idx, 'marks', parseInt(e.target.value) || 1)}
                        required
                      />
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3">
            {submitting ? 'Creating Quiz...' : 'Publish Quiz'}
          </button>
        </form>
      </Modal>

      {/* Results View Modal */}
      <Modal isOpen={isResultsOpen} onClose={() => setIsResultsOpen(false)} title={`Attempt Results: ${selectedQuiz?.title}`} size="lg">
        <div className="space-y-4">
          {results.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-white/5 border-b border-white/5 text-surface-200/50 uppercase text-[11px] font-bold">
                    <th className="p-4">Student</th>
                    <th className="p-4">Attempted At</th>
                    <th className="p-4">Time Taken</th>
                    <th className="p-4 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {results.map((r) => (
                    <tr key={r.id} className="hover:bg-white/2 transition">
                      <td className="p-4">
                        <div className="font-semibold text-white">{r.student_name}</div>
                        <div className="text-xs text-surface-200/40">{r.student_email}</div>
                      </td>
                      <td className="p-4 text-xs text-surface-200/60">
                        {new Date(r.attempted_at).toLocaleString()}
                      </td>
                      <td className="p-4 text-surface-200/70 font-mono">
                        {r.time_taken ? `${Math.floor(r.time_taken / 60)}m ${r.time_taken % 60}s` : '-'}
                      </td>
                      <td className="p-4 text-right font-bold text-primary-400">
                        {r.score}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-8 text-surface-200/40 italic">No quiz submissions received yet.</p>
          )}
        </div>
      </Modal>

    </div>
  );
};

export default ManageQuizzes;
