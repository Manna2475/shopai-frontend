import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await resetPassword(email);

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSent(true);
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">SHOP AI</div>
        <h1 className="auth-title">Reset your password</h1>
        <p className="auth-subtitle">
          Enter your email and we'll send you a link to reset your password.
        </p>

        {error && (
          <div className="auth-error" role="alert">
            <span>⚠️</span> {error}
          </div>
        )}

        {sent ? (
          <div className="auth-success" role="status">
            <p>✅ Password reset email sent!</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              Check your inbox at <strong>{email}</strong> and click the link to reset your password.
            </p>
            <button
              className="auth-submit-btn"
              style={{ marginTop: '1.5rem' }}
              onClick={() => { setSent(false); setEmail(''); }}
            >
              Send another email
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="forgot-email" className="auth-label">Email address</label>
              <input
                id="forgot-email"
                type="email"
                className="auth-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || !email}
              id="forgot-submit"
            >
              {loading ? (
                <><span className="btn-spinner"></span> Sending...</>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>
        )}

        <p className="auth-footer-text">
          Remember your password?{' '}
          <Link to="/login" className="auth-link">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
