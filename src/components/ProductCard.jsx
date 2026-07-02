import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePersonalization } from '../context/PersonalizationContext';

const PLACEHOLDER_IMAGE = "https://placehold.co/400x400/f1f5f9/64748b?text=No+Image";

const ProductCard = ({ item }) => {
  const navigate = useNavigate();
  const { wishlist, toggleWishlist } = usePersonalization();
  
  const isWished = wishlist?.some(p => p.product_id === item.product_id);

  const handleProductClick = (e) => {
    e.preventDefault();
    navigate(`/product/${item.product_id}`, { state: { product: item } });
  };

  return (
    <div className="product-card">
      <button 
        className="wishlist-btn"
        onClick={() => toggleWishlist(item)}
        title={isWished ? "Remove from wishlist" : "Add to wishlist"}
      >
        {isWished ? '❤️' : '🤍'}
      </button>

      <a
        href={`/product/${item.product_id}`}
        onClick={handleProductClick}
        className="image-container"
        title="View Details"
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
            onClick={() => window.open(item.product_link, '_blank')}
          >
            Buy on Amazon
          </button>
        </div>
        <button
          className="btn-view-details"
          onClick={handleProductClick}
          style={{ marginTop: '0.75rem', width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--accent-color)', backgroundColor: 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
