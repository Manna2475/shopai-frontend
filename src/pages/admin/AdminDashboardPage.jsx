import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

const StatCard = ({ label, value, icon }) => (
  <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', border: '1px solid rgba(128,128,128,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
    <span style={{ fontSize: '2rem' }}>{icon}</span>
    <div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{value ?? '—'}</div>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{label}</div>
    </div>
  </div>
);

const ActivityList = ({ title, items, renderRow }) => (
  <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', border: '1px solid rgba(128,128,128,0.1)' }}>
    <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 700 }}>{title}</h3>
    {items?.length > 0 ? (
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {items.map((item, i) => <li key={i}>{renderRow(item)}</li>)}
      </ul>
    ) : (
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No data yet.</p>
    )}
  </div>
);

const AdminDashboardPage = () => {
  const { session } = useAuth();
  const [stats, setStats] = useState(null);
  const [top, setTop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const headers = { Authorization: `Bearer ${session?.access_token}` };

  useEffect(() => {
    Promise.all([
      fetch(`${BACKEND_URL}/admin/stats`, { headers }).then(r => r.json()),
      fetch(`${BACKEND_URL}/admin/top`, { headers }).then(r => r.json()),
    ])
      .then(([s, t]) => { setStats(s); setTop(t); })
      .catch(e => setError('Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard…</p>;
  if (error) return <p style={{ color: '#ef4444' }}>{error}</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Dashboard Overview</h2>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
        <StatCard label="Total Products" value={stats?.products_count} icon="📦" />
        <StatCard label="Registered Users" value={stats?.users_count} icon="👥" />
        <StatCard label="Wishlist Items" value={stats?.wishlist_count} icon="❤️" />
        <StatCard label="Total Searches" value={stats?.search_count} icon="🔍" />
        <StatCard label="Product Views" value={stats?.viewed_count} icon="👁" />
      </div>

      {/* Top Products */}
      {(top?.most_wishlisted || top?.most_viewed) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          {top?.most_wishlisted && (
            <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(128,128,128,0.1)' }}>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>❤️ Most Wishlisted</h3>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{top.most_wishlisted.product_name}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{top.most_wishlisted._count} saves</p>
            </div>
          )}
          {top?.most_viewed && (
            <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(128,128,128,0.1)' }}>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>👁 Most Viewed</h3>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{top.most_viewed.product_name}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{top.most_viewed._count} views</p>
            </div>
          )}
        </div>
      )}

      {/* Activity Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
        <ActivityList
          title="🔍 Latest Searches"
          items={stats?.latest_searches}
          renderRow={row => (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid rgba(128,128,128,0.07)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>"{row.search_query}"</span>
              <span style={{ color: 'var(--text-secondary)' }}>{row.results_count} results</span>
            </div>
          )}
        />
        <ActivityList
          title="❤️ Latest Wishlist Activity"
          items={stats?.latest_wishlist}
          renderRow={row => (
            <div style={{ padding: '0.4rem 0', borderBottom: '1px solid rgba(128,128,128,0.07)', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
              {row?.products?.product_name || row.product_id}
            </div>
          )}
        />
        <ActivityList
          title="👁 Latest Product Views"
          items={stats?.latest_views}
          renderRow={row => (
            <div style={{ padding: '0.4rem 0', borderBottom: '1px solid rgba(128,128,128,0.07)', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
              {row?.products?.product_name || row.product_id}
            </div>
          )}
        />
        <ActivityList
          title="🆕 Newest Products"
          items={stats?.newest_products}
          renderRow={row => (
            <div style={{ padding: '0.4rem 0', borderBottom: '1px solid rgba(128,128,128,0.07)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.product_name}</span>
              <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>{row.category?.split('|')[0]}</span>
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default AdminDashboardPage;
