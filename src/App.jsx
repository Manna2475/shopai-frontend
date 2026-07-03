import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import { PersonalizationProvider, usePersonalization } from './context/PersonalizationContext';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';

import './App.css';
import WishlistPage from './pages/WishlistPage';
import HistoryPage from './pages/HistoryPage';
import RecentlyViewedPage from './pages/RecentlyViewedPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminImportPage from './pages/admin/AdminImportPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminAuditPage from './pages/admin/AdminAuditPage';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

// --- Skeleton Card for loading state ---
const SkeletonCard = () => (
  <div className="product-card skeleton-card">
    <div className="skeleton skeleton-image" />
    <div className="card-content">
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line short" />
    </div>
  </div>
);

import FiltersSidebar from './components/FiltersSidebar';
import Pagination from './components/Pagination';

// --- Main ShopPage ---
function ShopPage() {
  const [products, setProducts] = useState([]);
  const [recos, setRecos] = useState([]);
  const [search, setSearch] = useState('');
  const [lastQuery, setLastQuery] = useState('');
  
  // New Filter & Pagination State
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('relevance');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [suggestions, setSuggestions] = useState([]);  // Phase 7: Did-you-mean
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const { addSearchHistory } = usePersonalization();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Handle URL state (e.g. redirected from History page)
  useEffect(() => {
    // If we wanted to parse window.history.state for search prefill, we could do it here
    // but the original logic didn't break.
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const executeSearch = (q, f, s, p) => {
    setIsLoading(true);
    setErrorMsg('');
    
    fetch(`${BACKEND_URL}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, filters: f, sort_by: s, page: p, limit: 20 }),
    })
      .then(res => {
        if (!res.ok) throw new Error(`Server Error: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setProducts(data.results || []);
        if (q && data.results?.length > 0 && p === 1) {
          addSearchHistory(q, data.results.length);
        }
        setRecos(data.recommendations || []);
        setIsFallback(data.is_fallback || false);
        setTotalCount(data.total_count || 0);
        setSuggestions(data.suggestions || []);  // Phase 7
        setHasSearched(true);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error:', err);
        setIsLoading(false);
        setErrorMsg('Network failure. Please try again.');
      });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) return;
    setLastQuery(trimmed);
    setPage(1);
    executeSearch(trimmed, filters, sortBy, 1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
    executeSearch(lastQuery, newFilters, sortBy, 1);
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setPage(1);
    executeSearch(lastQuery, filters, newSort, 1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    executeSearch(lastQuery, filters, sortBy, newPage);
  };

  const isFiltersActive = Object.values(filters).some(v => v !== '');

  return (
    <div className="app">
      <Navbar
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearch}
        isLoading={isLoading}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {errorMsg && (
        <div style={{ backgroundColor: '#ef4444', color: 'white', padding: '1rem', textAlign: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
          {errorMsg}
        </div>
      )}

      <main className="main-container" style={{ display: 'flex', gap: '2rem', padding: '2rem', minHeight: '100vh', backgroundColor: 'var(--bg-body)' }}>
        
        {/* Sidebar Filters */}
        <aside style={{ flex: '0 0 250px' }}>
          <FiltersSidebar 
            filters={filters} 
            onFilterChange={handleFilterChange} 
            sortBy={sortBy} 
            onSortChange={handleSortChange} 
          />
        </aside>

        {/* Main Content Area */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Skeleton shown while fetch is in-flight */}
          {isLoading && (
            <section>
              <h3 className="section-title">🔍 Loading...</h3>
              <div className="product-grid">
                {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            </section>
          )}

          {/* Hero shown before any search or filter */}
          {!hasSearched && !isLoading && !isFiltersActive && (
            <div className="hero-section">
              <h1 className="hero-title">Discover Your Next Favorite Product</h1>
              <p className="hero-subtitle">
                Powered by AI. Search for anything to get started with our smart recommendation engine.
              </p>
            </div>
          )}

          {/* Results — only rendered AFTER fetch completes */}
          {hasSearched && !isLoading && (
            <>
              {isFallback && (
                <div className="fallback-notice" role="status">
                  🔍 No exact match found for <strong>"{lastQuery}"</strong>. Showing recommended alternatives.
                </div>
              )}

              {recos.length > 0 && page === 1 && (
                <section style={{ marginBottom: '4rem' }}>
                  <h3 className="section-title">✨ Recommended for You</h3>
                  <div className="product-grid">
                    {recos.map(item => <ProductCard key={item.product_id} item={item} />)}
                  </div>
                </section>
              )}

              <section>
                {products.length > 0 ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <h3 className="section-title" style={{ margin: 0 }}>
                        {lastQuery ? `📦 Search Results for "${lastQuery}"` : '📦 Browse Products'}
                      </h3>
                      <span style={{ color: 'var(--text-secondary)' }}>{totalCount} total</span>
                    </div>
                    
                    <div className="product-grid">
                      {products.map(item => <ProductCard key={item.product_id} item={item} />)}
                    </div>
                    
                    <Pagination 
                      currentPage={page} 
                      totalCount={totalCount} 
                      limit={20} 
                      onPageChange={handlePageChange} 
                    />
                  </>
                ) : (
                  <div className="no-results" style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: 'var(--bg-card)', borderRadius: '16px' }}>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
                      {isFiltersActive 
                        ? '😕 No products match the selected filters.' 
                        : '😕 No products found. Please try a different search term.'}
                    </p>

                    {/* Phase 7: Did-you-mean suggestions */}
                    {suggestions.length > 0 && (
                      <div style={{ marginTop: '1.5rem' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>Did you mean…</p>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                          {suggestions.map(s => (
                            <button
                              key={s}
                              onClick={() => {
                                setSearch(s);
                                setLastQuery(s);
                                setPage(1);
                                executeSearch(s, filters, sortBy, 1);
                              }}
                              style={{
                                padding: '0.4rem 1rem',
                                borderRadius: '99px',
                                border: '1px solid var(--accent-color)',
                                backgroundColor: 'transparent',
                                color: 'var(--accent-color)',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 500,
                              }}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <button 
                      onClick={() => handleFilterChange({})}
                      style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent-color)', color: 'white', cursor: 'pointer' }}
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// --- Auth Page Wrapper (no navbar, full screen) ---
function AuthLayout({ children }) {
  return <div className="auth-layout">{children}</div>;
}

// --- Root App with Router & Auth ---
function App() {
  return (
    <Router>
      <AuthProvider>
        <PersonalizationProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />
            <Route path="/signup" element={<AuthLayout><SignupPage /></AuthLayout>} />
            <Route path="/forgot-password" element={<AuthLayout><ForgotPasswordPage /></AuthLayout>} />
            <Route path="/reset-password" element={<AuthLayout><ResetPasswordPage /></AuthLayout>} />

            {/* Protected Routes */}
            <Route path="/" element={<ProtectedRoute><ShopPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            <Route path="/recent" element={<ProtectedRoute><RecentlyViewedPage /></ProtectedRoute>} />
            <Route path="/product/:id" element={<ProtectedRoute><ProductDetailsPage /></ProtectedRoute>} />

            {/* Admin Routes — protected by AdminRoute guard */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="import" element={<AdminImportPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="audit" element={<AdminAuditPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PersonalizationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;