import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd) => {
    if (pwd.length < 8) return 'Password must be at least 8 characters long.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const pwdError = validatePassword(password);
    if (pwdError) { setError(pwdError); return; }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { data, error } = await signUp({ email, password, fullName });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      // If email confirmation is required by Supabase, inform the user.
      // Otherwise they will be logged in automatically and we navigate home.
      if (data?.user?.identities?.length === 0) {
        setError('This email is already registered. Please log in.');
        setLoading(false);
      } else if (data?.session) {
        navigate('/');
      } else {
        setSuccessMessage(
          '🎉 Account created! Please check your email to confirm your address before signing in.'
        );
        setLoading(false);
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">SHOP AI</div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join SHOP AI for personalized recommendations</p>

        {error && (
          <div className="auth-error" role="alert">
            <span>⚠️</span> {error}
          </div>
        )}

        {successMessage && (
          <div className="auth-success" role="status">
            {successMessage}
          </div>
        )}

        {!successMessage && (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="signup-name" className="auth-label">Full Name</label>
              <input
                id="signup-name"
                type="text"
                className="auth-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                required
                autoComplete="name"
                autoFocus
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-email" className="auth-label">Email address</label>
              <input
                id="signup-email"
                type="email"
                className="auth-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password" className="auth-label">Password</label>
              <div className="auth-input-wrapper">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  autoComplete="new-password"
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
              {password && (
                <div className="password-strength">
                  <div
                    className={`password-strength-bar ${
                      password.length >= 12 ? 'strong'
                      : password.length >= 8 ? 'medium'
                      : 'weak'
                    }`}
                  ></div>
                  <span className="password-strength-label">
                    {password.length >= 12 ? 'Strong' : password.length >= 8 ? 'Medium' : 'Weak'}
                  </span>
                </div>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="signup-confirm-password" className="auth-label">Confirm Password</label>
              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input ${
                  confirmPassword && password !== confirmPassword ? 'auth-input-error' : ''
                }`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
                autoComplete="new-password"
              />
              {confirmPassword && password !== confirmPassword && (
                <span className="auth-field-error">Passwords do not match</span>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || !email || !password || !fullName}
              id="signup-submit"
            >
              {loading ? (
                <><span className="btn-spinner"></span> Creating account...</>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        )}

        <p className="auth-footer-text">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
