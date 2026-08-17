import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const Notifications = () => {
  const toast = useToast();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const res = await api.get(`/notifications?page=${page}&limit=20`);
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unread_count || 0);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      toast.success('Notification marked as read');
    } catch (err) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to update notifications');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto space-y-6 page-enter">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-sans">Notifications</h1>
          <p className="text-sm text-surface-200/50">Stay updated on course status, grading, and assignments</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllAsRead} className="btn btn-secondary btn-sm">
            Mark all as read ✓
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl border transition duration-200 flex items-start gap-4 justify-between ${
                n.is_read
                  ? 'glass border-white/5 bg-white/2'
                  : 'bg-primary-600/10 border-primary-500/30 glow-primary'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className={`font-semibold ${n.is_read ? 'text-surface-200' : 'text-white'}`}>{n.title}</h3>
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary-500" />}
                </div>
                <p className="text-sm text-surface-200/70">{n.message}</p>
                <p className="text-[10px] text-surface-200/40">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
              
              {!n.is_read && (
                <button
                  onClick={() => handleMarkAsRead(n.id)}
                  className="text-xs text-primary-400 font-semibold hover:underline"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
          
          <Pagination page={page} pages={Math.ceil(notifications.length / 20) || 1} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState icon="🔔" title="All caught up!" message="You have no notifications at this time." />
      )}
    </div>
  );
};

export default Notifications;
