import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProfilePage() {
  const { user, signOut, updatePassword } = useAuth();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const handleLogout = async () => {
    setLogoutLoading(true);
    await signOut();
    navigate('/login');
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword.length < 8) {
      setPwdError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('Passwords do not match.');
      return;
    }

    setPwdLoading(true);
    const { error } = await updatePassword(newPassword);

    if (error) {
      setPwdError(error.message);
    } else {
      setPwdSuccess('✅ Password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    }
    setPwdLoading(false);
  };

  // Format the join date nicely
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown';

  const getInitials = () => {
    const name = user?.user_metadata?.full_name || user?.email || '';
    if (user?.user_metadata?.full_name) {
      const parts = name.split(' ');
      return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2);
    }
    return name[0]?.toUpperCase() || '?';
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Back Link */}
        <Link to="/" className="profile-back-link">← Back to SHOP AI</Link>

        {/* Profile Header */}
        <div className="profile-header-card">
          <div className="profile-avatar-large">{getInitials()}</div>
          <div className="profile-header-info">
            <h1 className="profile-name">
              {user?.user_metadata?.full_name || 'User'}
            </h1>
            <p className="profile-email">{user?.email}</p>
            <p className="profile-joined">Member since {joinedDate}</p>
          </div>
        </div>

        {/* Account Info Card */}
        <div className="profile-card">
          <h2 className="profile-section-title">Account Information</h2>
          <div className="profile-info-grid">
            <div className="profile-info-item">
              <span className="profile-info-label">Full Name</span>
              <span className="profile-info-value">
                {user?.user_metadata?.full_name || '—'}
              </span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">Email Address</span>
              <span className="profile-info-value">{user?.email}</span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">Account Status</span>
              <span className="profile-info-value profile-status-badge">
                {user?.email_confirmed_at ? '✅ Verified' : '⏳ Unverified'}
              </span>
            </div>
            <div className="profile-info-item">
              <span className="profile-info-label">User ID</span>
              <span className="profile-info-value profile-uid">{user?.id}</span>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="profile-card">
          <h2 className="profile-section-title">Change Password</h2>

          {pwdError && (
            <div className="auth-error" role="alert" style={{ marginBottom: '1rem' }}>
              <span>⚠️</span> {pwdError}
            </div>
          )}
          {pwdSuccess && (
            <div className="auth-success" role="status" style={{ marginBottom: '1rem' }}>
              {pwdSuccess}
            </div>
          )}

          <form className="auth-form" onSubmit={handlePasswordUpdate} noValidate>
            <div className="auth-field">
              <label htmlFor="profile-new-password" className="auth-label">New Password</label>
              <div className="auth-input-wrapper">
                <input
                  id="profile-new-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword(p => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="profile-confirm-password" className="auth-label">Confirm New Password</label>
              <input
                id="profile-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input ${
                  confirmPassword && newPassword !== confirmPassword ? 'auth-input-error' : ''
                }`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
              />
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={pwdLoading || !newPassword || !confirmPassword}
              id="profile-update-pwd"
            >
              {pwdLoading ? (
                <><span className="btn-spinner"></span> Updating...</>
              ) : (
                'Update Password'
              )}
            </button>
          </form>
        </div>

        {/* Danger Zone Card */}
        <div className="profile-card profile-danger-zone">
          <h2 className="profile-section-title danger">Danger Zone</h2>
          <p className="profile-danger-desc">
            Sign out of your account on this device.
          </p>
          <button
            className="btn-logout"
            onClick={handleLogout}
            disabled={logoutLoading}
            id="profile-logout"
          >
            {logoutLoading ? 'Signing out...' : '🚪 Sign Out'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
