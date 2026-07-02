import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { usePersonalization } from '../context/PersonalizationContext';
import ProductCard from '../components/ProductCard';
import Navbar from '../components/Navbar';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";
const PLACEHOLDER_IMAGE = "https://placehold.co/400x400/f1f5f9/64748b?text=No+Image";

const ProductDetailsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { addRecentlyViewed } = usePersonalization();
  
  const [product, setProduct] = useState(location.state?.product || null);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(!product);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!product) {
      navigate('/');
      return;
    }

    addRecentlyViewed(product);

    const fetchRecommendations = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/search`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: product.product_name })
        });
        const data = await response.json();
        if (data.recommendations) {
          setRecommendations(data.recommendations);
        }
      } catch (err) {
        console.error("Failed to load recommendations", err);
      }
    };

    fetchRecommendations();
  }, [product, addRecentlyViewed, navigate]);

  if (!product) return null;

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
        
        {/* Product Details Section */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3rem', backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: '20px', boxShadow: 'var(--shadow-md)', marginBottom: '3rem' }}>
          <div style={{ flex: '1 1 400px', backgroundColor: 'white', borderRadius: '16px', padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img 
              src={product.img_link} 
              alt={product.product_name}
              onError={(e) => e.target.src = PLACEHOLDER_IMAGE}
              style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }}
            />
          </div>
          <div style={{ flex: '2 1 400px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span style={{ color: 'var(--accent-color)', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              {product.category?.replace(/\|/g, ' > ')}
            </span>
            <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: '1.2' }}>
              {product.product_name}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '1.2rem', color: '#fbbf24', fontWeight: 'bold' }}>⭐ {product.rating}</span>
              <span style={{ color: 'var(--text-secondary)' }}>({product.rating_count} ratings)</span>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '2rem' }}>
              {Number(product.discounted_price).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
            </div>
            
            <button 
              className="btn-primary" 
              style={{ padding: '1rem 2rem', fontSize: '1.1rem', maxWidth: '300px' }}
              onClick={() => window.open(product.product_link, '_blank')}
            >
              Buy on Amazon
            </button>
          </div>
        </div>

        {/* Recommended Products Section */}
        {recommendations.length > 0 && (
          <>
            <h2 className="section-title">You Might Also Like</h2>
            <div className="product-grid">
              {recommendations.map((item) => (
                <ProductCard key={item.product_id} item={item} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default ProductDetailsPage;
