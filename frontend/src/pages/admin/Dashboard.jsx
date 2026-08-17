import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data.data);
      } catch (err) {
        console.error('Error fetching admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return <div className="text-center py-16">Failed to load statistics</div>;

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-3xl font-bold font-sans">System Overview</h1>
        <p className="text-sm text-surface-200/50">Core operational stats and registrations</p>
      </div>

      {/* Numerical Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon="👥" label="Total Students" value={stats.total_students} color="primary" />
        <StatCard icon="👨‍🏫" label="Total Teachers" value={stats.total_teachers} color="accent" />
        <StatCard icon="📚" label="Total Courses" value={stats.total_courses} color="success" />
        <StatCard icon="🎓" label="Total Enrollments" value={stats.total_enrollments} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Course assets counts */}
        <div className="lg:col-span-2 glass p-6 rounded-2xl border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white">Course Assets Count</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-white/2 rounded-xl border border-white/5">
              <span className="text-2xl">🚀</span>
              <p className="text-xs text-surface-200/40 mt-1">Published</p>
              <p className="text-xl font-bold mt-1">{stats.published_courses}</p>
            </div>
            <div className="p-4 bg-white/2 rounded-xl border border-white/5">
              <span className="text-2xl">✍️</span>
              <p className="text-xs text-surface-200/40 mt-1">Assignments</p>
              <p className="text-xl font-bold mt-1">{stats.total_assignments}</p>
            </div>
            <div className="p-4 bg-white/2 rounded-xl border border-white/5">
              <span className="text-2xl">⏱️</span>
              <p className="text-xs text-surface-200/40 mt-1">Quizzes</p>
              <p className="text-xl font-bold mt-1">{stats.total_quizzes}</p>
            </div>
          </div>
        </div>

        {/* Recent Monthly Activity list */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white">Monthly Enrollment Trend</h3>
          {stats.monthly_stats && stats.monthly_stats.length > 0 ? (
            <div className="space-y-3">
              {stats.monthly_stats.map((monthData, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm py-1 border-b border-white/5">
                  <span className="text-surface-200/70">{monthData.month}</span>
                  <span className="font-semibold text-primary-400">{monthData.enrollments} enrollments</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-surface-200/40 italic">No historical trend data found.</p>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
