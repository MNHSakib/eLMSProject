import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CourseLearn = () => {
  const { courseId } = useParams();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const fetchCourseContent = async () => {
      try {
        const [courseRes, assignRes, quizRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get(`/assignments/course/${courseId}`),
          api.get(`/quizzes/course/${courseId}`)
        ]);

        setCourse(courseRes.data.data);
        setLessons(courseRes.data.data.lessons || []);
        setAssignments(assignRes.data.data || []);
        setQuizzes(quizRes.data.data || []);

        if (courseRes.data.data.lessons?.length > 0) {
          setActiveLesson(courseRes.data.data.lessons[0]);
        }
        
        // Fetch current progress
        const checkRes = await api.get(`/enrollments/check/${courseId}`);
        setProgress(checkRes.data.data?.progress || 0);

      } catch (err) {
        console.error('Error loading learn content:', err);
        toast.error('Failed to load course learning materials');
      } finally {
        setLoading(false);
      }
    };
    fetchCourseContent();
  }, [courseId, toast]);

  const handleLessonComplete = async (lessonIndex) => {
    // Basic auto progress calculator
    const totalItems = lessons.length;
    if (totalItems === 0) return;
    
    const newProgress = Math.min(100, Math.round(((lessonIndex + 1) / totalItems) * 100));
    if (newProgress > progress) {
      try {
        await api.put(`/enrollments/${courseId}/progress`, { progress: newProgress });
        setProgress(newProgress);
        toast.success(`Progress updated to ${newProgress}%!`);
      } catch (err) {
        console.error('Failed to update progress:', err);
      }
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 page-enter">
      {/* Lecture Screen and Material details */}
      <div className="lg:col-span-2 space-y-6">
        {activeLesson ? (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold">{activeLesson.title}</h1>
            
            {/* Video Player */}
            {activeLesson.video_url ? (
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/5 shadow-2xl">
                <video
                  src={activeLesson.video_url}
                  controls
                  className="w-full h-full"
                  onEnded={() => {
                    const idx = lessons.findIndex(l => l.id === activeLesson.id);
                    handleLessonComplete(idx);
                  }}
                />
              </div>
            ) : (
              <div className="aspect-video w-full rounded-2xl glass flex items-center justify-center flex-col text-center p-6">
                <span className="text-6xl mb-2">📖</span>
                <p className="text-surface-200/50">No lecture video for this lesson. Refer to materials below.</p>
              </div>
            )}

            {/* Description */}
            <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
              <h3 className="font-semibold text-lg">About this lesson</h3>
              <p className="text-surface-200/70 text-sm leading-relaxed">{activeLesson.description || 'No description provided.'}</p>
              
              {/* PDF Materials */}
              {activeLesson.pdf_file && (
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-sm font-medium">📥 Reference Document</span>
                  <a
                    href={activeLesson.pdf_file}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Download PDF 📑
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="glass p-12 text-center rounded-2xl">
            <p className="text-surface-200/50">No lessons uploaded yet for this course.</p>
          </div>
        )}
      </div>

      {/* Playlist Sidebar: Lessons, Assignments, Quizzes */}
      <div className="space-y-6">
        {/* Progress Card */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-3">
          <div className="flex justify-between text-sm font-semibold">
            <span>Course Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
            <div 
              className="h-full gradient-primary transition-all duration-500" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>

        {/* Syllabus / Lessons */}
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary-400">Lessons</h3>
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
            {lessons.map((lesson, idx) => (
              <button
                key={lesson.id}
                onClick={() => setActiveLesson(lesson)}
                className={`w-full text-left p-4 flex items-start gap-3 transition ${
                  activeLesson?.id === lesson.id ? 'bg-primary-600/10' : 'hover:bg-white/5'
                }`}
              >
                <span className="text-xs font-semibold py-1 px-2 rounded bg-white/5 text-surface-200">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold truncate text-white">{lesson.title}</h4>
                  {lesson.duration && <p className="text-xs text-surface-200/50 mt-0.5">⏱️ {lesson.duration}</p>}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Quizzes */}
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-accent-400">Quizzes</h3>
          </div>
          <div className="max-h-48 overflow-y-auto divide-y divide-white/5">
            {quizzes.length > 0 ? (
              quizzes.map((quiz) => (
                <div key={quiz.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white truncate">{quiz.title}</p>
                    <p className="text-xs text-surface-200/50">⏱️ {quiz.time_limit} mins | {quiz.question_count || 0} Qs</p>
                  </div>
                  <div>
                    {quiz.attempted ? (
                      <span className="badge badge-success text-[10px] py-1 px-2">Score: {quiz.result?.score}%</span>
                    ) : (
                      <Link to={`/student/quiz/${quiz.id}`} className="btn btn-primary btn-sm text-xs py-1 px-2">
                        Start
                      </Link>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="p-4 text-xs text-surface-200/50">No quizzes for this course.</p>
            )}
          </div>
        </div>

        {/* Assignments */}
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-warning-400">Assignments</h3>
          </div>
          <div className="max-h-48 overflow-y-auto divide-y divide-white/5">
            {assignments.length > 0 ? (
              assignments.map((assignment) => (
                <div key={assignment.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white truncate">{assignment.title}</p>
                    <p className="text-xs text-surface-200/50">Due: {new Date(assignment.deadline).toLocaleDateString()}</p>
                  </div>
                  <div>
                    {assignment.submission ? (
                      <span className="badge badge-success text-[10px] py-1 px-2">
                        {assignment.submission.status === 'graded' ? `Graded: ${assignment.submission.grade}` : 'Submitted'}
                      </span>
                    ) : (
                      <Link to={`/student/assignment/${assignment.id}`} className="btn btn-secondary btn-sm text-xs py-1 px-2">
                        Submit
                      </Link>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="p-4 text-xs text-surface-200/50">No assignments assigned.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default CourseLearn;
