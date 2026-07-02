import React, { useState, useEffect } from 'react';
import { usePersonalization } from '../context/PersonalizationContext';
import ProductCard from '../components/ProductCard';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

const RecentlyViewedPage = () => {
  const { recentlyViewed, isLoading } = usePersonalization();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="app">
      <Navbar 
        search=""
        onSearchChange={() => {}}
        onSearchSubmit={(e) => { e.preventDefault(); navigate('/'); }}
        isLoading={false}
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
      />
      <main className="main-container" style={{ minHeight: '100vh' }}>
        <h2 className="section-title">Recently Viewed 👁</h2>
        {isLoading ? (
          <p>Loading history...</p>
        ) : recentlyViewed?.length > 0 ? (
          <div className="product-grid">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.product_id} item={item} />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <p>You haven't viewed any products recently.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default RecentlyViewedPage;
