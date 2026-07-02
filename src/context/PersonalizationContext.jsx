import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const PersonalizationContext = createContext();

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

export const PersonalizationProvider = ({ children }) => {
  const { session } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (session?.access_token) {
      loadPersonalizationData(session.access_token);
    } else {
      setWishlist([]);
      setRecentlyViewed([]);
      setSearchHistory([]);
    }
  }, [session]);

  const getHeaders = (token) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  const loadPersonalizationData = async (token) => {
    setIsLoading(true);
    try {
      const [wlRes, rvRes, shRes] = await Promise.all([
        fetch(`${BACKEND_URL}/wishlist`, { headers: getHeaders(token) }),
        fetch(`${BACKEND_URL}/history/viewed`, { headers: getHeaders(token) }),
        fetch(`${BACKEND_URL}/history/search`, { headers: getHeaders(token) })
      ]);
      
      if (wlRes.ok) setWishlist(await wlRes.json());
      if (rvRes.ok) setRecentlyViewed(await rvRes.json());
      if (shRes.ok) setSearchHistory(await shRes.json());
    } catch (error) {
      console.error("Failed to load personalization data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleWishlist = async (product) => {
    if (!session?.access_token) return;
    const isWished = wishlist.some(p => p.product_id === product.product_id);
    
    // Optimistic UI update
    if (isWished) {
      setWishlist(prev => prev.filter(p => p.product_id !== product.product_id));
    } else {
      setWishlist(prev => [product, ...prev]);
    }

    try {
      if (isWished) {
        await fetch(`${BACKEND_URL}/wishlist`, {
          method: 'DELETE',
          headers: getHeaders(session.access_token),
          body: JSON.stringify({ product_id: product.product_id })
        });
      } else {
        await fetch(`${BACKEND_URL}/wishlist`, {
          method: 'POST',
          headers: getHeaders(session.access_token),
          body: JSON.stringify({ product_id: product.product_id })
        });
      }
    } catch (error) {
      console.error("Failed to toggle wishlist", error);
      // Revert on failure
      loadPersonalizationData(session.access_token);
    }
  };

  const addRecentlyViewed = async (product) => {
    if (!session?.access_token) return;
    
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.product_id !== product.product_id);
      return [product, ...filtered].slice(0, 30);
    });

    try {
      await fetch(`${BACKEND_URL}/history/viewed`, {
        method: 'POST',
        headers: getHeaders(session.access_token),
        body: JSON.stringify({ product_id: product.product_id })
      });
    } catch (error) {
      console.error("Failed to add recently viewed", error);
    }
  };

  const addSearchHistory = async (query, resultsCount) => {
    if (!session?.access_token) return;
    
    setSearchHistory(prev => {
      const filtered = prev.filter(h => h.search_query !== query);
      return [{ search_query: query, results_count: resultsCount, searched_at: new Date().toISOString() }, ...filtered].slice(0, 20);
    });

    try {
      await fetch(`${BACKEND_URL}/history/search`, {
        method: 'POST',
        headers: getHeaders(session.access_token),
        body: JSON.stringify({ query, results_count: resultsCount })
      });
    } catch (error) {
      console.error("Failed to add search history", error);
    }
  };

  const clearSearchHistory = async () => {
    if (!session?.access_token) return;
    setSearchHistory([]);
    try {
      await fetch(`${BACKEND_URL}/history/search`, {
        method: 'DELETE',
        headers: getHeaders(session.access_token)
      });
    } catch (error) {
      console.error("Failed to clear search history", error);
    }
  };

  return (
    <PersonalizationContext.Provider value={{
      wishlist,
      recentlyViewed,
      searchHistory,
      isLoading,
      toggleWishlist,
      addRecentlyViewed,
      addSearchHistory,
      clearSearchHistory,
      loadPersonalizationData
    }}>
      {children}
    </PersonalizationContext.Provider>
  );
};

export const usePersonalization = () => useContext(PersonalizationContext);
