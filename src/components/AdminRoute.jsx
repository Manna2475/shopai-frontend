import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

/**
 * AdminRoute – verifies the current user holds an admin/super_admin role via backend.
 *
 * Flow:
 *   1. If Supabase session is still loading → show "Verifying…"
 *   2. If no session → redirect to /login
 *   3. Call GET /admin/me with Bearer token
 *      - 200 + role=admin/super_admin → allow access
 *      - 401 (bad/missing token) → redirect to /login
 *      - 403 (authenticated but not admin) → redirect to /
 *      - Network error → redirect to / (fail closed)
 */
const AdminRoute = ({ children }) => {
  const { session, loading } = useAuth();
  const [roleStatus, setRoleStatus] = useState('loading'); // 'loading' | 'admin' | 'denied' | 'unauthenticated'

  useEffect(() => {
    if (loading) return;

    if (!session?.access_token) {
      setRoleStatus('unauthenticated');
      return;
    }

    fetch(`${BACKEND_URL}/admin/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(async (r) => {
        if (r.status === 401) {
          setRoleStatus('unauthenticated');
          return;
        }
        if (r.status === 403) {
          setRoleStatus('denied');
          return;
        }
        if (!r.ok) {
          // Unexpected error — fail closed
          setRoleStatus('denied');
          return;
        }
        const data = await r.json();
        const role = data?.role;
        if (role === 'admin' || role === 'super_admin') {
          setRoleStatus('admin');
        } else {
          setRoleStatus('denied');
        }
      })
      .catch(() => {
        // Network error (e.g. backend down) — fail closed
        setRoleStatus('denied');
      });
  }, [session, loading]);

  // Still waiting for Supabase session or backend response
  if (loading || roleStatus === 'loading') {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        minHeight: '100vh', backgroundColor: 'var(--bg-body)'
      }}>
        <p style={{ color: 'var(--text-secondary)' }}>Verifying admin access…</p>
      </div>
    );
  }

  if (roleStatus === 'unauthenticated') return <Navigate to="/login" replace />;
  if (roleStatus === 'denied') return <Navigate to="/" replace />;
  return children;
};

export default AdminRoute;
