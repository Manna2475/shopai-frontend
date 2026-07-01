import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Navbar component with search (passed from parent), theme toggle,
 * and a user avatar dropdown menu when authenticated.
 */
function Navbar({ search, onSearchChange, onSearchSubmit, isLoading, theme, onToggleTheme }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown if user clicks outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
    navigate('/login');
  };

  // Get initials for avatar
  const getInitials = () => {
    if (!user) return '?';
    const name = user.user_metadata?.full_name || user.email || '';
    if (user.user_metadata?.full_name) {
      const parts = name.split(' ');
      return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2);
    }
    return name[0]?.toUpperCase() || '?';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-title" style={{ textDecoration: 'none' }}>
        SHOP AI
      </Link>

      <form className="search-container" onSubmit={onSearchSubmit}>
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products (e.g. 'Cable', 'Samsung')..."
        />
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? '...' : 'Search'}
        </button>
      </form>

      <div className="navbar-actions">
        <button
          className="btn-icon theme-toggle"
          onClick={onToggleTheme}
          title="Toggle Theme"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {user ? (
          <div className="user-menu-wrapper" ref={menuRef}>
            <button
              className="user-avatar-btn"
              onClick={() => setMenuOpen(prev => !prev)}
              title={user.email}
              aria-label="Open user menu"
              aria-expanded={menuOpen}
            >
              {getInitials()}
            </button>

            {menuOpen && (
              <div className="user-dropdown" role="menu">
                <div className="user-dropdown-header">
                  <div className="user-dropdown-avatar">{getInitials()}</div>
                  <div>
                    {user.user_metadata?.full_name && (
                      <p className="user-dropdown-name">{user.user_metadata.full_name}</p>
                    )}
                    <p className="user-dropdown-email">{user.email}</p>
                  </div>
                </div>
                <div className="user-dropdown-divider"></div>
                <Link
                  to="/profile"
                  className="user-dropdown-item"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  <span>👤</span> My Profile
                </Link>
                <div className="user-dropdown-divider"></div>
                <button
                  className="user-dropdown-item user-dropdown-logout"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <span>🚪</span> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="navbar-auth-links">
            <Link to="/login" className="btn-nav-link">Log In</Link>
            <Link to="/signup" className="btn-nav-signup">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
