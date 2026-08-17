import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const linksByRole = {
    student: [
      { path: '/student/dashboard', label: 'Dashboard', icon: '📊' },
      { path: '/student/my-courses', label: 'My Courses', icon: '📚' },
      { path: '/student/grades', label: 'Grades & Results', icon: '🏆' },
      { path: '/student/profile', label: 'Profile', icon: '👤' },
      { path: '/student/notifications', label: 'Notifications', icon: '🔔' }
    ],
    teacher: [
      { path: '/teacher/dashboard', label: 'Dashboard', icon: '📈' },
      { path: '/teacher/my-courses', label: 'Manage Courses', icon: '🎓' },
      { path: '/teacher/create-course', label: 'Create Course', icon: '➕' },
      { path: '/teacher/send-notification', label: 'Announcements', icon: '📢' },
      { path: '/teacher/profile', label: 'Profile', icon: '👤' }
    ],
    admin: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: '🛡️' },
      { path: '/admin/users', label: 'Manage Users', icon: '👥' },
      { path: '/admin/courses', label: 'Manage Courses', icon: '📚' },
      { path: '/admin/categories', label: 'Categories', icon: '🏷️' },
      { path: '/admin/reports', label: 'System Reports', icon: '📊' }
    ]
  };

  const navLinks = linksByRole[user.role] || [];

  return (
    <aside className="w-64 glass min-h-[calc(100vh-73px)] border-r border-white/5 py-6 px-4 hidden md:flex flex-col gap-2">
      <div className="px-4 mb-6">
        <p className="text-xs font-semibold tracking-wider text-surface-200/40 uppercase">Navigation</p>
      </div>
      <nav className="flex flex-col gap-1.5">
        {navLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                isActive
                  ? 'bg-primary-600/25 text-primary-400 border-l-4 border-primary-500'
                  : 'text-surface-200/70 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <span className="text-lg">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
