import React, { useState, useEffect } from 'react';
import { usePersonalization } from '../context/PersonalizationContext';
import ProductCard from '../components/ProductCard';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

const WishlistPage = () => {
  const { wishlist, isLoading } = usePersonalization();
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
        <h2 className="section-title">My Wishlist ❤️</h2>
        {isLoading ? (
          <p>Loading wishlist...</p>
        ) : wishlist?.length > 0 ? (
          <div className="product-grid">
            {wishlist.map((item) => (
              <ProductCard key={item.product_id} item={item} />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <p>Your wishlist is empty.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default WishlistPage;
