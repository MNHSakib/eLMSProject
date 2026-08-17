import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { question_id: 'A' | 'B' | 'C' | 'D' }
  
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await api.get(`/quizzes/${id}`);
        setQuiz(res.data.data);
        setQuestions(res.data.data.questions || []);
        setTimeLeft((res.data.data.time_limit || 30) * 60);
      } catch (err) {
        console.error('Error fetching quiz:', err);
        toast.error('Failed to load quiz');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id, navigate, toast]);

  // Timer effect
  useEffect(() => {
    if (loading || result || timeLeft <= 0) {
      if (timeLeft === 0 && !result && !loading) {
        handleSubmit(); // auto submit on timeout
      }
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, loading, result]);

  const handleSelectOption = (qId, optionKey) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: optionKey
    }));
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([qId, val]) => ({
        question_id: parseInt(qId),
        selected_answer: val
      }));

      // Calculate time taken in seconds
      const totalTime = (quiz.time_limit || 30) * 60;
      const timeTaken = totalTime - timeLeft;

      const res = await api.post(`/quizzes/${id}/attempt`, {
        answers: formattedAnswers,
        time_taken: timeTaken
      });

      setResult(res.data.data);
      toast.success('Quiz submitted successfully!');
    } catch (err) {
      console.error('Quiz submit error:', err);
      toast.error(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) return <LoadingSpinner fullScreen />;

  // Display Result Screen
  if (result) {
    return (
      <div className="max-w-2xl mx-auto text-center glass p-8 rounded-2xl border border-white/10 shadow-2xl space-y-6 page-enter">
        <span className="text-6xl animate-float">🎉</span>
        <h1 className="text-3xl font-bold font-sans">Quiz Completed!</h1>
        <p className="text-surface-200/50">Here are your score metrics</p>

        <div className="grid grid-cols-2 gap-4 py-6 border-y border-white/5">
          <div>
            <p className="text-xs text-surface-200/50 uppercase font-semibold">Final Score</p>
            <p className="text-4xl font-extrabold text-primary-400">{result.score}%</p>
          </div>
          <div>
            <p className="text-xs text-surface-200/50 uppercase font-semibold">Correct Answers</p>
            <p className="text-4xl font-extrabold text-success-400">{result.correct_answers} / {result.total_questions}</p>
          </div>
        </div>

        <button 
          onClick={() => navigate(`/student/course-learn/${quiz.course_id}`)} 
          className="btn btn-primary px-8"
        >
          Back to Course Curriculum
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-12 glass rounded-2xl">
        <p className="text-surface-200/50">This quiz doesn't have any questions yet.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const selectedOption = answers[currentQuestion.id];

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      {/* Header and Timer */}
      <div className="glass p-5 rounded-xl border border-white/5 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-lg">{quiz.title}</h2>
          <p className="text-xs text-surface-200/50">Question {currentIdx + 1} of {questions.length}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg">⏱️</span>
          <span className={`font-mono font-bold text-lg ${timeLeft < 60 ? 'text-danger-400 animate-pulse' : 'text-white'}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Question Card */}
      <div className="glass p-6 md:p-8 rounded-2xl border border-white/5 space-y-6">
        <p className="text-lg font-semibold text-white">{currentQuestion.question_text}</p>
        
        {/* MCQ Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['a', 'b', 'c', 'd'].map(optKey => {
            const label = currentQuestion[`option_${optKey}`];
            const upperKey = optKey.toUpperCase();
            return (
              <button
                key={optKey}
                onClick={() => handleSelectOption(currentQuestion.id, upperKey)}
                className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${
                  selectedOption === upperKey
                    ? 'border-primary-500 bg-primary-600/10 text-white font-semibold'
                    : 'border-white/10 hover:border-white/20 text-surface-200 hover:text-white'
                }`}
              >
                <span>{upperKey}. {label}</span>
                {selectedOption === upperKey && <span className="text-primary-500">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
          disabled={currentIdx === 0}
          className="btn btn-secondary disabled:opacity-30"
        >
          ← Previous
        </button>

        {currentIdx < questions.length - 1 ? (
          <button
            onClick={() => setCurrentIdx(prev => prev + 1)}
            className="btn btn-primary"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn btn-success px-8 shadow-lg glow-success"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz 🏁'}
          </button>
        )}
      </div>
    </div>
  );
};

export default TakeQuiz;
