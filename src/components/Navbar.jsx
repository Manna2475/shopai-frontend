import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePersonalization } from '../context/PersonalizationContext';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";
// sessionStorage key so we only call /admin/me once per browser session
const ADMIN_CACHE_KEY = 'shopai_admin_role';

/**
 * Navbar component with search (passed from parent), theme toggle,
 * and a user avatar dropdown menu when authenticated.
 */
function Navbar({ search, onSearchChange, onSearchSubmit, isLoading, theme, onToggleTheme }) {
  const { user, session, signOut } = useAuth();
  const { wishlist } = usePersonalization();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // --- Admin role detection (cached in sessionStorage) ---
  // 'unknown' = not yet checked, 'loading' = checking, true/false = resolved
  const [isAdmin, setIsAdmin] = useState(() => {
    const cached = sessionStorage.getItem(ADMIN_CACHE_KEY);
    if (cached === 'true') return true;
    if (cached === 'false') return false;
    return 'unknown';
  });

  useEffect(() => {
    // Only fetch if we have a session and haven't resolved yet
    if (!session?.access_token || isAdmin !== 'unknown') return;

    setIsAdmin('loading');

    fetch(`${BACKEND_URL}/admin/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(async (r) => {
        if (!r.ok) {
          sessionStorage.setItem(ADMIN_CACHE_KEY, 'false');
          setIsAdmin(false);
          return;
        }
        const data = await r.json();
        const admin = data?.role === 'admin' || data?.role === 'super_admin';
        sessionStorage.setItem(ADMIN_CACHE_KEY, String(admin));
        setIsAdmin(admin);
      })
      .catch(() => {
        // Fail silently — hide Admin Panel item
        sessionStorage.setItem(ADMIN_CACHE_KEY, 'false');
        setIsAdmin(false);
      });
  }, [session, isAdmin]);

  // Clear admin cache on logout (when user becomes null)
  useEffect(() => {
    if (!user) {
      sessionStorage.removeItem(ADMIN_CACHE_KEY);
      setIsAdmin('unknown');
    }
  }, [user]);

  // Close dropdown on outside click OR Escape key
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    sessionStorage.removeItem(ADMIN_CACHE_KEY);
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
          style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', padding: '0.5rem' }}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            <Link to="/wishlist" title="Wishlist" style={{ textDecoration: 'none', fontSize: '1.2rem', position: 'relative', padding: '0.5rem' }}>
              ❤️
              {wishlist?.length > 0 && <span className="nav-badge">{wishlist.length}</span>}
            </Link>
            
            <Link to="/history" title="Search History" style={{ textDecoration: 'none', fontSize: '1.2rem', padding: '0.5rem' }}>
              🕒
            </Link>

            <Link to="/recent" title="Recently Viewed" style={{ textDecoration: 'none', fontSize: '1.2rem', padding: '0.5rem' }}>
              👁
            </Link>

            <div className="user-menu-wrapper" ref={menuRef} style={{ marginLeft: '0.5rem' }}>
              <button
                className="user-avatar-btn"
                onClick={() => setMenuOpen(prev => !prev)}
                title={user.email}
                aria-label="Open user menu"
                aria-expanded={menuOpen}
                aria-haspopup="true"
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
                  <Link
                    to="/wishlist"
                    className="user-dropdown-item"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>❤️</span> Wishlist
                  </Link>
                  <Link
                    to="/recent"
                    className="user-dropdown-item"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>👁</span> Recently Viewed
                  </Link>
                  <Link
                    to="/history"
                    className="user-dropdown-item"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>🕒</span> Search History
                  </Link>

                  {/* Admin Panel — visible only to admin/super_admin users */}
                  {isAdmin === true && (
                    <>
                      <div className="user-dropdown-divider"></div>
                      <Link
                        to="/admin"
                        className="user-dropdown-item"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        style={{ color: 'var(--accent-color)', fontWeight: 600 }}
                      >
                        <span>🛠</span> Admin Panel
                      </Link>
                    </>
                  )}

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
          </>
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
