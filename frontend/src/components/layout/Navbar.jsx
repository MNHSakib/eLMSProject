import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchUnreadCount = async () => {
        try {
          const res = await api.get('/notifications?limit=1');
          setUnreadNotifications(res.data.unread_count || 0);
        } catch (error) {
          console.error('Error fetching notification count:', error);
        }
      };
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // 30s polling
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-40 w-full px-6 py-4 flex items-center justify-between border-b border-white/5">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider gradient-text font-sans">
        <span className="text-2xl">🎓</span> Antigravity LMS
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to="/courses" className="text-sm font-medium hover:text-primary-400 transition">Browse Courses</Link>
            
            {/* Notification Bell */}
            <Link to={`/${user.role}/notifications`} className="relative p-2 text-surface-200 hover:text-white transition">
              <span className="text-xl">🔔</span>
              {unreadNotifications > 0 && (
                <span className="absolute top-0 right-0 bg-danger-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowDropdown(!showDropdown)} 
                className="flex items-center gap-2 focus:outline-none"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-primary-500" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm font-medium text-surface-200 hidden md:inline">{user.name}</span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-3 w-48 glass rounded-xl py-2 border border-white/5 shadow-2xl animate-scale-in">
                  <div className="px-4 py-2 border-b border-white/5">
                    <p className="text-xs text-surface-200/50">Signed in as</p>
                    <p className="text-sm font-semibold truncate">{user.email}</p>
                  </div>
                  <Link 
                    to={`/${user.role}/profile`} 
                    onClick={() => setShowDropdown(false)} 
                    className="block px-4 py-2 text-sm hover:bg-white/5 transition"
                  >
                    My Profile
                  </Link>
                  <Link 
                    to={`/${user.role}/dashboard`} 
                    onClick={() => setShowDropdown(false)} 
                    className="block px-4 py-2 text-sm hover:bg-white/5 transition"
                  >
                    Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout} 
                    className="w-full text-left px-4 py-2 text-sm text-danger-400 hover:bg-white/5 transition"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/courses" className="text-sm font-medium hover:text-primary-400 transition">Courses</Link>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
