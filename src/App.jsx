import { useState } from 'react';
import './App.css';

function App() {
  const [userId, setUserId] = useState('AG3D6O4STAQKAY2UVGEUV46KN35Q');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 🔴 IMPORTANT: REPLACE THIS URL WITH YOUR RENDER URL
  const API_URL = "https://shopai-backend-lsgy.onrender.com/recommend"; 

  const getRecommendations = async () => {
    setLoading(true);
    setError('');
    setProducts([]);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      });

      const data = await response.json();
      
      if (data.error) throw new Error(data.error);
      setProducts(data);
      
    } catch (err) {
      setError("Failed to fetch data. Is the backend running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>🛍️ ShopAI Recommender</h1>
      
      <div style={{ marginBottom: "20px" }}>
        <input 
          type="text" 
          value={userId} 
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter User ID"
          style={{ padding: "10px", width: "300px", marginRight: "10px" }}
        />
        <button onClick={getRecommendations} style={{ padding: "10px 20px", cursor: "pointer" }}>
          {loading ? "Thinking..." : "Get Suggestions"}
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "20px" }}>
        {products.map((item, index) => (
          <div key={index} style={{ border: "1px solid #ddd", padding: "10px", borderRadius: "8px" }}>
            <img src={item.image} alt={item.product_name} style={{ width: "100%", height: "150px", objectFit: "contain" }} />
            <h3>{item.product_name.substring(0, 30)}...</h3>
            <p><strong>Price:</strong> ₹{item.price}</p>
            <p>⭐ {item.rating} / 5</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;