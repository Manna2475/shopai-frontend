import React from 'react';

const FiltersSidebar = ({ filters, onFilterChange, sortBy, onSortChange }) => {
  const handleCategoryChange = (e) => {
    onFilterChange({ ...filters, category: e.target.value });
  };

  const handlePriceChange = (e, type) => {
    onFilterChange({ ...filters, [type]: e.target.value });
  };

  const handleRatingChange = (e) => {
    onFilterChange({ ...filters, min_rating: e.target.value });
  };

  const clearFilters = () => {
    onFilterChange({ category: '', min_price: '', max_price: '', min_rating: '' });
  };

  return (
    <div className="filters-sidebar" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-card)', borderRadius: '16px', border: '1px solid rgba(128,128,128,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Filters</h3>
        <button 
          onClick={clearFilters}
          style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', fontSize: '0.9rem' }}
        >
          Clear All
        </button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Sort By</label>
        <select 
          value={sortBy} 
          onChange={(e) => onSortChange(e.target.value)}
          style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.2)', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)' }}
        >
          <option value="relevance">Relevance</option>
          <option value="newest">Newest</option>
          <option value="highest_rated">Highest Rated</option>
          <option value="lowest_price">Lowest Price</option>
          <option value="highest_price">Highest Price</option>
          <option value="most_popular">Most Popular</option>
        </select>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Category</label>
        <input 
          type="text" 
          placeholder="e.g. Electronics, Home"
          value={filters.category || ''}
          onChange={handleCategoryChange}
          style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.2)', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)' }}
        />
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Price Range</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="number" 
            placeholder="Min"
            value={filters.min_price || ''}
            onChange={(e) => handlePriceChange(e, 'min_price')}
            style={{ width: '50%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.2)', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)' }}
          />
          <input 
            type="number" 
            placeholder="Max"
            value={filters.max_price || ''}
            onChange={(e) => handlePriceChange(e, 'max_price')}
            style={{ width: '50%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.2)', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Minimum Rating</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input 
            type="range" 
            min="0" 
            max="5" 
            step="0.5"
            value={filters.min_rating || 0}
            onChange={handleRatingChange}
            style={{ flexGrow: 1 }}
          />
          <span style={{ fontSize: '0.9rem', width: '30px', textAlign: 'right' }}>{filters.min_rating || 0}⭐</span>
        </div>
      </div>
    </div>
  );
};

export default FiltersSidebar;
