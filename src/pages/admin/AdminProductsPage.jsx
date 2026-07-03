import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";
const EMPTY_FORM = { product_id: '', product_name: '', category: '', discounted_price: '', rating: '', rating_count: '', img_link: '', product_link: '' };

const AdminProductsPage = () => {
  const { session } = useAuth();
  const headers = { Authorization: `Bearer ${session?.access_token}`, 'Content-Type': 'application/json' };

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit' | 'delete'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const fetchProducts = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20, search, category: categoryFilter });
    fetch(`${BACKEND_URL}/admin/products?${params}`, { headers })
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setTotal(d.total || 0); })
      .catch(() => showToast('Failed to load products.'))
      .finally(() => setLoading(false));
  }, [page, search, categoryFilter, session]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openCreate = () => { setForm(EMPTY_FORM); setFormError(''); setModal('create'); };
  const openEdit = (p) => { setSelectedProduct(p); setForm({ ...p, discounted_price: p.discounted_price ?? '', rating: p.rating ?? '', rating_count: p.rating_count ?? '' }); setFormError(''); setModal('edit'); };
  const openDelete = (p) => { setSelectedProduct(p); setModal('delete'); };

  const handleFormChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleCreate = async () => {
    if (!form.product_id || !form.product_name) { setFormError('product_id and product_name are required.'); return; }
    setFormLoading(true); setFormError('');
    const r = await fetch(`${BACKEND_URL}/admin/products`, { method: 'POST', headers, body: JSON.stringify(form) });
    const d = await r.json();
    setFormLoading(false);
    if (r.ok) { setModal(null); fetchProducts(); showToast('Product created.'); }
    else setFormError(d.error || 'Failed to create product.');
  };

  const handleEdit = async () => {
    setFormLoading(true); setFormError('');
    const r = await fetch(`${BACKEND_URL}/admin/products/${selectedProduct.product_id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    const d = await r.json();
    setFormLoading(false);
    if (r.ok) { setModal(null); fetchProducts(); showToast('Product updated.'); }
    else setFormError(d.error || 'Failed to update product.');
  };

  const handleDelete = async () => {
    setFormLoading(true);
    const r = await fetch(`${BACKEND_URL}/admin/products/${selectedProduct.product_id}`, { method: 'DELETE', headers });
    setFormLoading(false);
    if (r.ok) { setModal(null); fetchProducts(); showToast('Product deleted.'); }
    else showToast('Failed to delete.');
  };

  const inputStyle = { width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)', backgroundColor: 'var(--bg-body)', color: 'var(--text-primary)', fontSize: '0.9rem' };
  const labelStyle = { display: 'block', marginBottom: '0.3rem', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 };

  const ProductForm = ({ onSubmit, submitLabel }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {[
        { name: 'product_id', label: 'Product ID *', disabled: modal === 'edit' },
        { name: 'product_name', label: 'Product Name *' },
        { name: 'category', label: 'Category' },
        { name: 'discounted_price', label: 'Price (₹)' },
        { name: 'rating', label: 'Rating (0-5)' },
        { name: 'rating_count', label: 'Rating Count' },
        { name: 'img_link', label: 'Image URL' },
        { name: 'product_link', label: 'Amazon Link' },
      ].map(f => (
        <div key={f.name}>
          <label style={labelStyle}>{f.label}</label>
          <input name={f.name} value={form[f.name]} onChange={handleFormChange} disabled={f.disabled} style={{ ...inputStyle, opacity: f.disabled ? 0.6 : 1 }} />
        </div>
      ))}
      {formError && <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{formError}</p>}
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button onClick={() => setModal(null)} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
        <button onClick={onSubmit} disabled={formLoading} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent-color)', color: 'white', cursor: 'pointer', fontWeight: 600 }}>
          {formLoading ? 'Saving…' : submitLabel}
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {toast && <div style={{ position: 'fixed', top: '1rem', right: '1rem', backgroundColor: '#10b981', color: 'white', padding: '0.75rem 1.25rem', borderRadius: '10px', zIndex: 999, fontWeight: 500 }}>{toast}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>📦 Products</h2>
        <button onClick={openCreate} style={{ padding: '0.65rem 1.5rem', borderRadius: '10px', border: 'none', backgroundColor: 'var(--accent-color)', color: 'white', fontWeight: 600, cursor: 'pointer' }}>
          + Add Product
        </button>
      </div>

      {/* Search / Filter Bar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input placeholder="Search by name…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ ...inputStyle, maxWidth: '300px' }} />
        <input placeholder="Filter by category…" value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }} style={{ ...inputStyle, maxWidth: '250px' }} />
      </div>

      {/* Table */}
      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(128,128,128,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ backgroundColor: 'rgba(128,128,128,0.05)', borderBottom: '1px solid rgba(128,128,128,0.1)' }}>
              {['Product Name', 'Category', 'Price', 'Rating', 'Actions'].map(h => (
                <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Loading…</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No products found.</td></tr>
            ) : products.map(p => (
              <tr key={p.product_id} style={{ borderBottom: '1px solid rgba(128,128,128,0.07)' }}>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.product_name}>{p.product_name}</td>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{p.category?.split('|')[0]?.slice(0, 30)}</td>
                <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)' }}>₹{p.discounted_price}</td>
                <td style={{ padding: '0.75rem 1rem', color: '#fbbf24' }}>⭐ {p.rating}</td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <button onClick={() => openEdit(p)} style={{ marginRight: '0.5rem', padding: '0.3rem 0.75rem', borderRadius: '6px', border: '1px solid var(--accent-color)', background: 'none', color: 'var(--accent-color)', cursor: 'pointer', fontSize: '0.8rem' }}>Edit</button>
                  <button onClick={() => openDelete(p)} style={{ padding: '0.3rem 0.75rem', borderRadius: '6px', border: 'none', backgroundColor: '#ef4444', color: 'white', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalCount={total} limit={20} onPageChange={setPage} />

      {/* Modal Overlay */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto' }}>
            {modal === 'create' && (
              <>
                <h3 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>Add Product</h3>
                <ProductForm onSubmit={handleCreate} submitLabel="Create" />
              </>
            )}
            {modal === 'edit' && (
              <>
                <h3 style={{ marginBottom: '1.5rem', fontWeight: 700 }}>Edit Product</h3>
                <ProductForm onSubmit={handleEdit} submitLabel="Save Changes" />
              </>
            )}
            {modal === 'delete' && (
              <>
                <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>Confirm Delete</h3>
                <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                  Are you sure you want to permanently delete <strong style={{ color: 'var(--text-primary)' }}>"{selectedProduct?.product_name}"</strong>? This action cannot be undone.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button onClick={() => setModal(null)} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: '1px solid rgba(128,128,128,0.3)', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>Cancel</button>
                  <button onClick={handleDelete} disabled={formLoading} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', backgroundColor: '#ef4444', color: 'white', cursor: 'pointer', fontWeight: 600 }}>
                    {formLoading ? 'Deleting…' : 'Delete Permanently'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
