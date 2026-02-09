import React, { useState, useEffect } from 'react';
import './App.css';

const PLACEHOLDER_IMAGE = "https://placehold.co/400x400/f1f5f9/64748b?text=No+Image";

function App() {
  const [products, setProducts] = useState([]);
  const [recos, setRecos] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;

    setIsLoading(true);
    setHasSearched(true);

    // ✅ FIX: Changed URL from '/products' to '/search'
    fetch("https://shopai-backend-lsgy.onrender.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: search })
    })
    .then(res => {
      // ✅ Safety Check: Handle non-200 responses (like 404 or 500)
      if (!res.ok) {
        throw new Error(`Server Error: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      setProducts(data.results);
      setRecos(data.recommendations);
      setIsLoading(false);
    })
    .catch(err => {
      console.error("Error:", err);
      setIsLoading(false);
      alert("Search failed. Please try again.");
    });
  };

  const addToCart = (productName) => {
    alert(`Added "${productName}" to cart!`);
  };

  // --- Components ---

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
          ⭐ {item.rating} <span style={{marginLeft:'5px', color:'var(--text-secondary)'}}>({item.rating_count || 100})</span>
        </div>
        <div className="card-footer">
          <span className="price">
            {Number(item.discounted_price).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
          </span>
          <button 
            className="btn-add-cart"
            onClick={() => addToCart(item.product_name)}
          >
            Add +
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-title">SHOP AI</div>
        
        <form className="search-container" onSubmit={handleSearch}>
          <input 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            placeholder="Search products (e.g. 'Cable', 'Samsung')..." 
          />
          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? "..." : "Search"}
          </button>
        </form>

        <button className="btn-icon theme-toggle" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </nav>

      {/* Main Content */}
      <main className="main-container">
        {!hasSearched ? (
          // HERO SECTION
          <div className="hero-section">
            <h1 className="hero-title">Discover Your Next Favorite Product</h1>
            <p className="hero-subtitle">
              Powered by AI. Search for anything to get started with our smart recommendation engine.
            </p>
          </div>
        ) : (
          // RESULTS SECTION
          <>
            {recos.length > 0 && (
              <section>
                <h3 className="section-title">✨ Recommended for You</h3>
                <div className="product-grid">
                  {recos.map(item => <ProductCard key={item.product_id} item={item} />)}
                </div>
              </section>
            )}

            <section style={{marginTop: '3rem'}}>
              <h3 className="section-title">
                {products.length > 0 ? "📦 Search Results" : "No Results Found"}
              </h3>
              <div className="product-grid">
                {products.map(item => <ProductCard key={item.product_id} item={item} />)}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;