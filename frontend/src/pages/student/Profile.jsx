import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';

const Profile = () => {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      formData.append('address', address);
      if (avatar) {
        formData.append('avatar', avatar);
      }

      const res = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUser(res.data.data);
      localStorage.setItem('lms_user', JSON.stringify(res.data.data));
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    setUpdatingPassword(true);
    try {
      await api.put('/users/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-8 page-enter">
      <div>
        <h1 className="text-3xl font-bold font-sans">My Profile</h1>
        <p className="text-sm text-surface-200/50">Manage your profile details and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Card & Details Form */}
        <div className="lg:col-span-2 glass p-6 md:p-8 rounded-2xl border border-white/5 space-y-6">
          <h2 className="text-xl font-bold text-white mb-4">Personal Details</h2>
          
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            
            {/* Avatar upload */}
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-surface-800 border border-white/10 flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl text-surface-200/35">👤</span>
                )}
              </div>
              <div className="space-y-2">
                <input
                  type="file"
                  id="avatarInput"
                  className="hidden"
                  onChange={handleAvatarChange}
                  accept="image/*"
                />
                <label
                  htmlFor="avatarInput"
                  className="btn btn-secondary cursor-pointer btn-sm"
                >
                  Upload New Avatar 📷
                </label>
                <p className="text-xs text-surface-200/40">JPG, PNG, GIF, WEBP up to 5MB</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="form-label">Email Address (Read-only)</label>
                <input
                  type="email"
                  className="form-input opacity-50 cursor-not-allowed"
                  value={user?.email || ''}
                  disabled
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. +1 234 567 890"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Role</label>
                <input
                  type="text"
                  className="form-input opacity-50 cursor-not-allowed uppercase"
                  value={user?.role || ''}
                  disabled
                />
              </div>
            </div>

            <div>
              <label className="form-label">Address</label>
              <textarea
                className="form-textarea"
                placeholder="Your home or billing address..."
                value={address}
                onChange={e => setAddress(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="btn btn-primary px-8 shadow-lg glow-primary"
            >
              {updatingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>

          </form>
        </div>

        {/* Change Password Panel */}
        <div className="glass p-6 md:p-8 rounded-2xl border border-white/5 space-y-6 h-fit">
          <h2 className="text-xl font-bold text-white mb-4">Security</h2>
          
          <form onSubmit={handleChangePassword} className="space-y-6">
            <div>
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="btn btn-secondary w-full"
            >
              {updatingPassword ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
