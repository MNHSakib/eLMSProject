import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const Grades = () => {
  const [grades, setGrades] = useState({ assignments: [], quizzes: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const res = await api.get('/users/grades');
        setGrades(res.data.data || { assignments: [], quizzes: [] });
      } catch (err) {
        console.error('Error fetching grades:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGrades();
  }, []);

  if (loading) return <LoadingSpinner />;

  const hasGrades = grades.assignments.length > 0 || grades.quizzes.length > 0;

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-3xl font-bold font-sans">My Grades & Results</h1>
        <p className="text-sm text-surface-200/50">Performance reports for all assignments and quizzes</p>
      </div>

      {hasGrades ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Assignments Grades */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">✍️ Assignments</h2>
            {grades.assignments.length > 0 ? (
              <div className="space-y-4">
                {grades.assignments.map((item, idx) => (
                  <div key={idx} className="glass p-5 rounded-xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-semibold text-white">{item.assignment_title}</h4>
                        <p className="text-xs text-surface-200/50">{item.course_title}</p>
                      </div>
                      <span className="badge badge-success">
                        Grade: {item.grade} / {item.max_marks}
                      </span>
                    </div>
                    {item.feedback && (
                      <div className="text-xs bg-white/5 p-3 rounded-lg border border-white/5">
                        <span className="font-semibold text-primary-400 block mb-1">Feedback:</span>
                        <p className="text-surface-200/70">{item.feedback}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-surface-200/40 italic">No graded assignments yet.</p>
            )}
          </div>

          {/* Quizzes Results */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">⏱️ Quiz Results</h2>
            {grades.quizzes.length > 0 ? (
              <div className="space-y-4">
                {grades.quizzes.map((item, idx) => (
                  <div key={idx} className="glass p-5 rounded-xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-semibold text-white">{item.quiz_title}</h4>
                        <p className="text-xs text-surface-200/50">{item.course_title}</p>
                      </div>
                      <span className="badge badge-primary">
                        Score: {item.score}%
                      </span>
                    </div>
                    <div className="text-xs flex gap-4 text-surface-200/50 pt-1">
                      <span>Correct: <strong className="text-white">{item.correct_answers} / {item.total_questions}</strong></span>
                      {item.attempted_at && (
                        <span>Attempted: <strong className="text-white">{new Date(item.attempted_at).toLocaleDateString()}</strong></span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-surface-200/40 italic">No quiz attempts yet.</p>
            )}
          </div>

        </div>
      ) : (
        <EmptyState 
          icon="🏆"
          title="No grades published yet" 
          message="Your performance records and quiz summaries will show up here as soon as they are graded." 
        />
      )}
    </div>
  );
};

export default Grades;
