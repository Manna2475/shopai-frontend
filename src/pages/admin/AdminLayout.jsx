import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin', label: '🏠 Dashboard', end: true },
  { to: '/admin/products', label: '📦 Products' },
  { to: '/admin/categories', label: '🏷️ Categories' },
  { to: '/admin/import', label: '📁 CSV Import' },
  { to: '/admin/analytics', label: '📊 Analytics' },
  { to: '/admin/audit', label: '📋 Audit Logs' },
];

const AdminLayout = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-body)', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '240px' : '0',
        minWidth: sidebarOpen ? '240px' : '0',
        backgroundColor: 'var(--bg-card)',
        borderRight: '1px solid rgba(128,128,128,0.15)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'width 0.2s, min-width 0.2s',
        position: 'sticky',
        top: 0,
        height: '100vh',
      }}>
        {/* Logo */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(128,128,128,0.1)' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #ec4899)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            ShopAI Admin
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {user?.email}
          </div>
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: '1rem 0', overflowY: 'auto' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={({ isActive }) => ({
                display: 'block',
                padding: '0.75rem 1.5rem',
                color: isActive ? 'var(--accent-color)' : 'var(--text-primary)',
                backgroundColor: isActive ? 'rgba(99,102,241,0.08)' : 'transparent',
                textDecoration: 'none',
                fontWeight: isActive ? 600 : 400,
                fontSize: '0.9rem',
                borderLeft: isActive ? '3px solid var(--accent-color)' : '3px solid transparent',
                transition: 'all 0.15s',
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div style={{ padding: '1rem', borderTop: '1px solid rgba(128,128,128,0.1)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <NavLink
            to="/"
            style={{ padding: '0.6rem 1rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.85rem', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(128,128,128,0.2)' }}
          >
            ← Back to Shop
          </NavLink>
          <button
            onClick={handleLogout}
            style={{ padding: '0.6rem 1rem', border: 'none', backgroundColor: '#ef4444', color: 'white', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Topbar */}
        <header style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'var(--nav-bg)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(128,128,128,0.1)',
          padding: '1rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <button
            onClick={() => setSidebarOpen(v => !v)}
            style={{ background: 'none', border: '1px solid rgba(128,128,128,0.2)', borderRadius: '8px', padding: '0.4rem 0.6rem', cursor: 'pointer', color: 'var(--text-primary)' }}
            title="Toggle sidebar"
          >
            ☰
          </button>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Admin Dashboard</span>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
