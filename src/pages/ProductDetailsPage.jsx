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
  const { addRecentlyViewed, recentlyViewed, wishlist, toggleWishlist } = usePersonalization();
  
  const [product, setProduct] = useState(location.state?.product || null);
  const [recommendations, setRecommendations] = useState([]);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(!product);
  const [toastMsg, setToastMsg] = useState('');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  const isWished = wishlist?.some(p => p.product_id === product?.product_id);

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

    // Fetch SVD recommendations reusing the search API with the product name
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

    // Fetch Similar Products based on category/price/rating
    const fetchSimilar = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/similar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            product_id: product.product_id,
            category: product.category,
            price: product.discounted_price,
            title: product.product_name
          })
        });
        const data = await response.json();
        setSimilarProducts(data || []);
      } catch (err) {
        console.error("Failed to load similar products", err);
      }
    };

    fetchRecommendations();
    fetchSimilar();
  }, [product, addRecentlyViewed, navigate]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.product_name,
        url: window.location.href
      }).catch(console.error);
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        setToastMsg('Product link copied.');
        setTimeout(() => setToastMsg(''), 3000);
      });
  };

  if (!product) return null;

  // Filter out the current product from continue shopping
  const continueShoppingItems = recentlyViewed.filter(p => p.product_id !== product.product_id).slice(0, 10);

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

      {toastMsg && (
        <div style={{ backgroundColor: '#10b981', color: 'white', padding: '1rem', textAlign: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
          {toastMsg}
        </div>
      )}

      <main className="main-container" style={{ minHeight: '100vh', padding: '2rem' }}>
        
        {/* Product Details Section */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3rem', backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: '20px', boxShadow: 'var(--shadow-md)', marginBottom: '3rem', position: 'relative' }}>
          
          <div style={{ flex: '1 1 400px', backgroundColor: 'white', borderRadius: '16px', padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img 
              src={product.img_link} 
              alt={product.product_name}
              onError={(e) => e.target.src = PLACEHOLDER_IMAGE}
              loading="lazy"
              style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }}
            />
          </div>

          <div style={{ flex: '2 1 400px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--accent-color)', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                {product.category?.replace(/\|/g, ' > ')}
              </span>
              
              <button 
                onClick={() => toggleWishlist(product)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                title={isWished ? "Remove from wishlist" : "Add to wishlist"}
              >
                {isWished ? '❤️' : '🤍'}
              </button>
            </div>
            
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
            
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                className="btn-primary" 
                style={{ padding: '1rem 2rem', fontSize: '1.1rem', flex: '1 1 200px' }}
                onClick={() => window.open(product.product_link, '_blank')}
              >
                Buy on Amazon
              </button>
              
              <button 
                onClick={handleShare}
                style={{ padding: '1rem', fontSize: '1.1rem', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)', border: '1px solid var(--accent-color)', borderRadius: '8px', cursor: 'pointer' }}
              >
                Share
              </button>

              <button 
                onClick={handleCopyLink}
                style={{ padding: '1rem', fontSize: '1.1rem', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)', border: '1px solid var(--accent-color)', borderRadius: '8px', cursor: 'pointer' }}
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>

        {/* Recommended Products Section */}
        {recommendations.length > 0 && (
          <section style={{ marginBottom: '3rem' }}>
            <h2 className="section-title">You May Also Like</h2>
            <div className="product-grid">
              {recommendations.slice(0, 8).map((item) => (
                <ProductCard key={item.product_id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Similar Products Section */}
        {similarProducts.length > 0 && (
          <section style={{ marginBottom: '3rem' }}>
            <h2 className="section-title">Similar Products</h2>
            <div className="product-grid">
              {similarProducts.map((item) => (
                <ProductCard key={item.product_id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Continue Shopping Section */}
        {continueShoppingItems.length > 0 && (
          <section>
            <h2 className="section-title">Continue Shopping</h2>
            <div className="product-grid">
              {continueShoppingItems.map((item) => (
                <ProductCard key={item.product_id} item={item} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ProductDetailsPage;
