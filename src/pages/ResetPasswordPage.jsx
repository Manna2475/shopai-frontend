import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';

/**
 * ResetPasswordPage handles the deep link from a Supabase password reset email.
 * Supabase redirects to /reset-password#access_token=...&type=recovery
 * The Supabase client automatically picks up the token from the URL hash
 * via onAuthStateChange (SIGNED_IN with type=recovery), so we just need
 * to let the user enter a new password.
 */
function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Supabase automatically exchanges the token from the URL hash.
    // We check whether the session is a password recovery session.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setIsValidSession(true);
      }
      setCheckingSession(false);
    });

    // Also check if we already have a session (e.g. user was already signed in)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsValidSession(true);
        setCheckingSession(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error } = await updatePassword(password);

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      // Redirect to home after 2 seconds
      setTimeout(() => navigate('/'), 2000);
    }
  };

  if (checkingSession) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner"></div>
      </div>
    );
  }

  if (!isValidSession) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">SHOP AI</div>
          <div className="auth-error" role="alert">
            ⚠️ This password reset link is invalid or has expired.
            Please request a new one.
          </div>
          <a href="/forgot-password" className="auth-submit-btn" style={{ marginTop: '1rem', textAlign: 'center', display: 'block', textDecoration: 'none' }}>
            Request New Link
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">SHOP AI</div>
        <h1 className="auth-title">Set new password</h1>
        <p className="auth-subtitle">Choose a strong password for your account.</p>

        {error && (
          <div className="auth-error" role="alert">
            <span>⚠️</span> {error}
          </div>
        )}

        {success ? (
          <div className="auth-success" role="status">
            ✅ Password updated successfully! Redirecting you...
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="reset-password" className="auth-label">New Password</label>
              <div className="auth-input-wrapper">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword(p => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reset-confirm-password" className="auth-label">Confirm New Password</label>
              <input
                id="reset-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input ${
                  confirmPassword && password !== confirmPassword ? 'auth-input-error' : ''
                }`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                required
              />
              {confirmPassword && password !== confirmPassword && (
                <span className="auth-field-error">Passwords do not match</span>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || !password || !confirmPassword}
              id="reset-submit"
            >
              {loading ? (
                <><span className="btn-spinner"></span> Updating...</>
              ) : (
                'Update Password'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ResetPasswordPage;
