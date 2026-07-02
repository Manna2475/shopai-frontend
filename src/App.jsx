import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';

import './App.css';

const PLACEHOLDER_IMAGE = "https://placehold.co/400x400/f1f5f9/64748b?text=No+Image";
const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

// --- Product Card Component (unchanged logic) ---
const ProductCard = ({ item }) => (
  <div className="product-card">
    <a
      href={item.product_link}
      target="_blank"
      rel="noopener noreferrer"
      className="image-container"
      title="View on Amazon"
    >
      <img
        src={item.img_link}
        onError={(e) => e.target.src = PLACEHOLDER_IMAGE}
        alt={item.product_name}
        loading="lazy"
      />
    </a>
    <div className="card-content">
      <h4 className="product-title" title={item.product_name}>{item.product_name}</h4>
      <div className="rating-badge">
        ⭐ {item.rating} <span style={{ marginLeft: '5px', color: 'var(--text-secondary)' }}>({item.rating_count || 100})</span>
      </div>
      <div className="card-footer">
        <span className="price">
          {Number(item.discounted_price).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
        </span>
        <button
          className="btn-add-cart"
          onClick={() => alert(`Added "${item.product_name}" to cart!`)}
        >
          Add +
        </button>
      </div>
    </div>
  </div>
);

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

// --- Main Shop Page (search + recommendations) ---
function ShopPage() {
  const [products, setProducts] = useState([]);
  const [recos, setRecos] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) return;

    // Start loading but do NOT set hasSearched yet — this prevents the
    // "No Results Found" flash that appeared before the backend responded.
    setIsLoading(true);
    setLastQuery(trimmed);

    fetch(`${BACKEND_URL}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: trimmed }),
    })
      .then(res => {
        if (!res.ok) throw new Error(`Server Error: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setProducts(data.results || []);
        setRecos(data.recommendations || []);
        setIsFallback(data.is_fallback || false);
        // Switch to results view ONLY after data is ready — never during loading
        setHasSearched(true);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error:', err);
        setIsLoading(false);
        alert('Search failed. Please try again.');
      });
  };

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

      <main className="main-container">
        {/* Skeleton shown while fetch is in-flight */}
        {isLoading && (
          <section>
            <h3 className="section-title">🔍 Searching...</h3>
            <div className="product-grid">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          </section>
        )}

        {/* Hero shown before any search — stays until backend responds */}
        {!hasSearched && !isLoading && (
          <div className="hero-section">
            <h1 className="hero-title">Discover Your Next Favorite Product</h1>
            <p className="hero-subtitle">
              Powered by AI. Search for anything to get started with our smart recommendation engine.
            </p>
          </div>
        )}

        {/* Results — only rendered AFTER fetch completes, never during loading */}
        {hasSearched && !isLoading && (
          <>
            {/* Fallback notice when no exact match was found */}
            {isFallback && (
              <div className="fallback-notice" role="status">
                🔍 No exact match found for <strong>"{lastQuery}"</strong>. Showing recommended alternatives.
              </div>
            )}

            {recos.length > 0 && (
              <section>
                <h3 className="section-title">✨ Recommended for You</h3>
                <div className="product-grid">
                  {recos.map(item => <ProductCard key={item.product_id} item={item} />)}
                </div>
              </section>
            )}

            <section style={{ marginTop: '3rem' }}>
              {products.length > 0 ? (
                <>
                  <h3 className="section-title">📦 Search Results</h3>
                  <div className="product-grid">
                    {products.map(item => <ProductCard key={item.product_id} item={item} />)}
                  </div>
                </>
              ) : (
                <div className="no-results">
                  <p>😕 No products found. Please try a different search term.</p>
                </div>
              )}
            </section>
          </>
        )}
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
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />
          <Route path="/signup" element={<AuthLayout><SignupPage /></AuthLayout>} />
          <Route path="/forgot-password" element={<AuthLayout><ForgotPasswordPage /></AuthLayout>} />
          <Route path="/reset-password" element={<AuthLayout><ResetPasswordPage /></AuthLayout>} />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <ShopPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;