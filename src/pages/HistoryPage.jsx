import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePersonalization } from '../context/PersonalizationContext';
import Navbar from '../components/Navbar';

const HistoryPage = () => {
  const { searchHistory, isLoading, clearSearchHistory } = usePersonalization();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleSearchClick = (query) => {
    navigate('/', { state: { search: query } });
  };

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 className="section-title" style={{ margin: 0 }}>Search History 🕒</h2>
          {searchHistory?.length > 0 && (
            <button 
              onClick={clearSearchHistory}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #ef4444', backgroundColor: 'transparent', color: '#ef4444', cursor: 'pointer' }}
            >
              Clear History
            </button>
          )}
        </div>

        {isLoading ? (
          <p>Loading history...</p>
        ) : searchHistory?.length > 0 ? (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {searchHistory.map((history, idx) => (
              <li key={idx} style={{ marginBottom: '1rem', backgroundColor: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(128,128,128,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong 
                    style={{ fontSize: '1.1rem', cursor: 'pointer', color: 'var(--accent-color)' }}
                    onClick={() => handleSearchClick(history.search_query)}
                  >
                    "{history.search_query}"
                  </strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {history.results_count} results • {new Date(history.searched_at).toLocaleDateString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="no-results">
            <p>Your search history is empty.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default HistoryPage;
