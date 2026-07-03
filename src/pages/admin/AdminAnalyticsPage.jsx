import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

const AdminAnalyticsPage = () => {
  const { session } = useAuth();
  const headers = { Authorization: `Bearer ${session?.access_token}` };

  const [analytics, setAnalytics] = useState(null);
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retrainMsg, setRetrainMsg] = useState('');
  const [retrainLoading, setRetrainLoading] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 4000); };

  useEffect(() => {
    Promise.all([
      fetch(`${BACKEND_URL}/admin/analytics`, { headers }).then(r => r.json()),
      fetch(`${BACKEND_URL}/admin/model`, { headers }).then(r => r.json()),
    ])
      .then(([a, m]) => { setAnalytics(a); setModel(m); })
      .catch(() => showToast('Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRetrain = async () => {
    setRetrainLoading(true);
    const r = await fetch(`${BACKEND_URL}/admin/retrain`, { method: 'POST', headers });
    const d = await r.json();
    setRetrainMsg(d.message || 'Retrain request sent.');
    setRetrainLoading(false);
  };

  if (loading) return <p style={{ color: 'var(--text-secondary)' }}>Loading analytics…</p>;

  const maxCatCount = analytics?.top_categories?.[0]?.count || 1;
  const maxKwCount = analytics?.top_keywords?.[0]?.count || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {toast && <div style={{ position: 'fixed', top: '1rem', right: '1rem', backgroundColor: '#10b981', color: 'white', padding: '0.75rem 1.25rem', borderRadius: '10px', zIndex: 999 }}>{toast}</div>}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>📊 Analytics</h2>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.25rem' }}>
        {[
          { label: 'Avg. Rating', value: analytics?.avg_rating ?? '—', icon: '⭐' },
          { label: 'Avg. Price', value: analytics?.avg_price ? `₹${analytics.avg_price}` : '—', icon: '💰' },
          { label: 'Top Categories', value: analytics?.top_categories?.length ?? '—', icon: '🏷️' },
          { label: 'Top Keywords', value: analytics?.top_keywords?.length ?? '—', icon: '🔍' },
        ].map(c => (
          <div key={c.label} style={{ backgroundColor: 'var(--bg-card)', borderRadius: '14px', padding: '1.25rem', border: '1px solid rgba(128,128,128,0.1)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.75rem' }}>{c.icon}</span>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{c.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Top Categories Bar Chart */}
        <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(128,128,128,0.1)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem' }}>🏷️ Products per Category (Top 10)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {analytics?.top_categories?.map(c => (
              <div key={c.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span style={{ color: 'var(--text-primary)', maxWidth: '70%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{c.count}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'rgba(128,128,128,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(c.count / maxCatCount) * 100}%`, backgroundColor: 'var(--accent-color)', borderRadius: '99px', transition: 'width 0.5s' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Keywords */}
        <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(128,128,128,0.1)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem' }}>🔍 Top 10 Searched Keywords</h3>
          {analytics?.top_keywords?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analytics.top_keywords.map(k => (
                <div key={k.keyword}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-primary)' }}>"{k.keyword}"</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{k.count}×</span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: 'rgba(128,128,128,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(k.count / maxKwCount) * 100}%`, backgroundColor: '#ec4899', borderRadius: '99px', transition: 'width 0.5s' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No search data available yet.</p>
          )}
        </div>
      </div>

      {/* Recently Imported */}
      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(128,128,128,0.1)' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>🆕 Recently Imported Products</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.1)', backgroundColor: 'rgba(128,128,128,0.04)' }}>
                {['Product Name', 'Category', 'Added'].map(h => <th key={h} style={{ padding: '0.65rem 1rem', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {(analytics?.recently_imported || []).map(p => (
                <tr key={p.product_id} style={{ borderBottom: '1px solid rgba(128,128,128,0.07)' }}>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--text-primary)', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.product_name}</td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)' }}>{p.category?.split('|')[0]?.slice(0, 30)}</td>
                  <td style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)' }}>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendation Model Info */}
      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(128,128,128,0.1)' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>🤖 Recommendation Model</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <p><span style={{ color: 'var(--text-secondary)' }}>Model Name:</span> <strong>{model?.model_name || 'svd_model'}</strong></p>
          <p><span style={{ color: 'var(--text-secondary)' }}>Model Version:</span> <strong>{model?.model_version || '—'}</strong></p>
          <p><span style={{ color: 'var(--text-secondary)' }}>Last Trained:</span> <strong>{model?.last_trained_at ? new Date(model.last_trained_at).toLocaleString() : 'Training metadata unavailable.'}</strong></p>
          {model?.notes && <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.85rem' }}>{model.notes}</p>}
        </div>
        <button onClick={handleRetrain} disabled={retrainLoading} style={{ padding: '0.75rem 1.5rem', borderRadius: '10px', border: '1px solid #f59e0b', backgroundColor: 'transparent', color: '#f59e0b', fontWeight: 600, cursor: 'pointer' }}>
          {retrainLoading ? 'Sending request…' : '⚠️ Request Retrain'}
        </button>
        {retrainMsg && (
          <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', backgroundColor: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: '10px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
            {retrainMsg}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
