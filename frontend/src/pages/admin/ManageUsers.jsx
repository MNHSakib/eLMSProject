import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';

const ManageUsers = () => {
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsersList = async () => {
    setLoading(true);
    try {
      const params = {
        role,
        search,
        page,
        limit: 20
      };
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const res = await api.get('/admin/users', { params });
      setUsers(res.data.data || []);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to load users:', err);
      toast.error('Failed to retrieve user listing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersList();
  }, [role, search, page]);

  const handleToggleActive = async (user) => {
    try {
      const nextActiveState = !user.is_active;
      await api.put(`/admin/users/${user.id}`, {
        is_active: nextActiveState,
        role: user.role
      });
      toast.success(`User ${nextActiveState ? 'activated' : 'deactivated'} successfully`);
      setUsers(prev => 
        prev.map(u => u.id === user.id ? { ...u, is_active: nextActiveState } : u)
      );
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.role === 'admin') {
      toast.error('Cannot delete administrative users');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete user: ${user.name}? This will delete all course content or enrollment data associated with them.`)) {
      return;
    }
    try {
      await api.delete(`/admin/users/${user.id}`);
      toast.success('User deleted successfully');
      setUsers(prev => prev.filter(u => u.id !== user.id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="space-y-6 page-enter">
      <div>
        <h1 className="text-3xl font-bold font-sans">Manage Users</h1>
        <p className="text-sm text-surface-200/50">Control registration profiles, verify teachers, or lock accounts</p>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="form-label text-xs">Search Name or Email</label>
          <input
            type="text"
            className="form-input text-sm"
            placeholder="Search email/name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div>
          <label className="form-label text-xs">Filter by Role</label>
          <select
            className="form-select text-sm"
            value={role}
            onChange={e => { setRole(e.target.value); setPage(1); }}
          >
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* User Table list */}
      {loading && users.length === 0 ? (
        <LoadingSpinner />
      ) : users.length > 0 ? (
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 text-[11px] font-bold text-surface-200/50 uppercase">
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/2 transition">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center font-bold text-white uppercase overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          user.name.charAt(0)
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{user.name}</div>
                        <div className="text-xs text-surface-200/40">{user.email}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`badge uppercase ${user.role === 'admin' ? 'badge-danger' : user.role === 'teacher' ? 'badge-primary' : 'badge-success'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4 text-surface-200/60 font-mono text-xs">{user.phone || '-'}</td>
                    <td className="p-4">
                      <span className={`badge ${user.is_active ? 'badge-success' : 'badge-danger'}`}>
                        {user.is_active ? 'Active' : 'Locked'}
                      </span>
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleToggleActive(user)}
                        className={`btn btn-sm ${user.is_active ? 'btn-secondary' : 'btn-success'}`}
                      >
                        {user.is_active ? 'Block 🔒' : 'Unblock 🔓'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user)}
                        disabled={user.role === 'admin'}
                        className="btn btn-danger btn-sm disabled:opacity-30"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={totalPages} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState title="No Users Found" message="Try searching for a different keyword or adjusting the role filter." />
      )}
    </div>
  );
};

export default ManageUsers;
