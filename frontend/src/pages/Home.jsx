import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden min-h-[85vh] flex flex-col justify-center">
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl -z-10 animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-600/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: '1.5s' }} />

      <div className="max-w-4xl mx-auto text-center px-6">
        <span className="badge badge-primary py-1.5 px-4 mb-6 animate-fade-in-down font-medium">
          🚀 Next Gen E-Learning Platform
        </span>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight animate-fade-in-up font-sans">
          Master New Skills with{' '}
          <span className="gradient-text font-bold">Interactive Learning</span>
        </h1>
        
        <p className="text-lg md:text-xl text-surface-200/70 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up">
          Gain access to high-quality video lectures, multiple-choice quizzes, structured assignments, and live grading. Learn on your schedule with expert instruction.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up">
          <Link to="/courses" className="btn btn-primary btn-lg w-full sm:w-auto shadow-lg glow-primary">
            Explore All Courses 📚
          </Link>
          
          {user ? (
            <Link to={`/${user.role}/dashboard`} className="btn btn-secondary btn-lg w-full sm:w-auto">
              Go to Dashboard 📊
            </Link>
          ) : (
            <Link to="/register" className="btn btn-secondary btn-lg w-full sm:w-auto">
              Join as a Student 🎓
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
