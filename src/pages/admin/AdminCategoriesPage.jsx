import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

const AdminCategoriesPage = () => {
  const { session } = useAuth();
  const headers = { Authorization: `Bearer ${session?.access_token}`, 'Content-Type': 'application/json' };

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(null); // 'rename' | 'delete'
  const [selected, setSelected] = useState('');
  const [newName, setNewName] = useState('');
  const [previewCount, setPreviewCount] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const fetchCategories = () => {
    setLoading(true);
    fetch(`${BACKEND_URL}/admin/categories`, { headers })
      .then(r => r.json())
      .then(d => setCategories(Array.isArray(d) ? d : []))
      .catch(() => showToast('Failed to load categories.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openRename = (cat) => {
    setSelected(cat);
    setNewName('');
    setPreviewCount(null);
    setError('');
    setModal('rename');
  };

  const openDelete = (cat) => {
    setSelected(cat);
    setError('');
    setModal('delete');
  };

  const handlePreview = async () => {
    if (!selected) return;
    setPreviewLoading(true);
    const r = await fetch(`${BACKEND_URL}/admin/categories/preview-rename`, {
      method: 'POST', headers, body: JSON.stringify({ old_name: selected })
    });
    const d = await r.json();
    setPreviewCount(d.count ?? null);
    setPreviewLoading(false);
  };

  const handleRename = async () => {
    if (!newName.trim()) { setError('New name is required.'); return; }
    setActionLoading(true); setError('');
    const r = await fetch(`${BACKEND_URL}/admin/categories/rename`, {
      method: 'POST', headers, body: JSON.stringify({ old_name: selected, new_name: newName.trim() })
    });
    const d = await r.json();
    setActionLoading(false);
    if (r.ok) { setModal(null); fetchCategories(); showToast(`Renamed to "${newName.trim()}" (${d.affected} products updated).`); }
    else setError(d.error || 'Failed to rename.');
  };

  const handleDelete = async () => {
    setActionLoading(true); setError('');
    const r = await fetch(`${BACKEND_URL}/admin/categories`, {
      method: 'DELETE', headers, body: JSON.stringify({ name: selected })
    });
    const d = await r.json();
    setActionLoading(false);
    if (r.ok) { setModal(null); fetchCategories(); showToast(`Category "${selected}" removed.`); }
    else setError(d.error || 'Cannot delete.');
  };

  const inputStyle = { width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)', fontSize: '0.9rem' };

  return (
    <div>
      {toast && <div style={{ position: 'fixed', top: '1rem', right: '1rem', backgroundColor: '#10b981', color: 'white', padding: '0.75rem 1.25rem', borderRadius: '10px', zIndex: 999 }}>{toast}</div>}

      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>🏷️ Category Management</h2>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading categories…</p>
      ) : (
        <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(128,128,128,0.1)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.1)', backgroundColor: 'rgba(128,128,128,0.05)' }}>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>Category Name</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: 'var(--text-secondary)', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat} style={{ borderBottom: '1px solid rgba(128,128,128,0.07)' }}>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)' }}>{cat}</td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                    <button onClick={() => openRename(cat)} style={{ marginRight: '0.5rem', padding: '0.3rem 0.75rem', borderRadius: '6px', border: '1px solid var(--accent-color)', background: 'none', color: 'var(--accent-color)', cursor: 'pointer', fontSize: '0.8rem' }}>Rename</button>
                    <button onClick={() => openDelete(cat)} style={{ padding: '0.3rem 0.75rem', borderRadius: '6px', border: 'none', backgroundColor: '#ef4444', color: 'white', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No categories found.</p>}
        </div>
      )}

      {/* Rename Modal */}
      {modal === 'rename' && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: '480px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1.5rem' }}>Rename Category</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Old name: <strong style={{ color: 'var(--text-primary)' }}>{selected}</strong></p>

            {previewCount !== null && (
              <div style={{ backgroundColor: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '10px', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
                ⚠️ This will update <strong>{previewCount}</strong> product(s).
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.3rem' }}>New Category Name</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input value={newName} onChange={e => setNewName(e.target.value)} style={inputStyle} placeholder="Enter new name…" />
                <button onClick={handlePreview} disabled={previewLoading} style={{ padding: '0.65rem 1rem', borderRadius: '8px', border: '1px solid var(--accent-color)', background: 'none', color: 'var(--accent-color)', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.85rem' }}>
                  {previewLoading ? '…' : 'Preview'}
                </button>
              </div>
            </div>
            {error && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(null)} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleRename} disabled={actionLoading || previewCount === null} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent-color)', color: 'white', cursor: 'pointer', fontWeight: 600, opacity: previewCount === null ? 0.6 : 1 }}>
                {actionLoading ? 'Renaming…' : 'Confirm Rename'}
              </button>
            </div>
            {previewCount === null && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>Click Preview to see affected products before confirming.</p>}
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modal === 'delete' && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: '420px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Delete Category</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              Delete category <strong style={{ color: 'var(--text-primary)' }}>"{selected}"</strong>? This will fail if any products use it.
            </p>
            {error && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(null)} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleDelete} disabled={actionLoading} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', backgroundColor: '#ef4444', color: 'white', cursor: 'pointer', fontWeight: 600 }}>
                {actionLoading ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
