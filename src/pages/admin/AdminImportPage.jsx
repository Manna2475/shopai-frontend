import React, { useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

const AdminImportPage = () => {
  const { session } = useAuth();
  const headers = { Authorization: `Bearer ${session?.access_token}` };
  const fileRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    setFile(f || null);
    setPreview(null);
    setResult(null);
    setError('');
  };

  const handlePreview = async () => {
    if (!file) return;
    setPreviewLoading(true);
    setError('');
    setPreview(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const r = await fetch(`${BACKEND_URL}/admin/import/preview`, { method: 'POST', headers, body: fd });
      const d = await r.json();
      if (!r.ok) { setError(d.error || 'Preview failed.'); }
      else setPreview(d);
    } catch { setError('Network error during preview.'); }
    setPreviewLoading(false);
  };

  const handleImport = async () => {
    if (!file || !preview) return;
    setImportLoading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const r = await fetch(`${BACKEND_URL}/admin/import/confirm`, { method: 'POST', headers, body: fd });
      const d = await r.json();
      if (!r.ok) { setError(d.error || 'Import failed.'); }
      else { setResult(d); setPreview(null); setFile(null); if (fileRef.current) fileRef.current.value = ''; }
    } catch { setError('Network error during import.'); }
    setImportLoading(false);
  };

  const statBoxStyle = (color) => ({
    flex: '1 1 140px',
    backgroundColor: 'var(--bg-card)',
    border: `1px solid ${color}22`,
    borderRadius: '12px',
    padding: '1.25rem',
    textAlign: 'center'
  });

  return (
    <div style={{ maxWidth: '760px' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>📁 CSV Import</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9rem' }}>
        Required columns: <strong>product_id</strong>, <strong>product_name</strong>.<br />
        Optional: category, discounted_price, rating, rating_count, img_link, product_link.
      </p>

      {/* File Picker */}
      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '2rem', border: '2px dashed rgba(128,128,128,0.2)', textAlign: 'center', marginBottom: '1.5rem' }}>
        <input ref={fileRef} type="file" accept=".csv" onChange={handleFileChange} style={{ display: 'none' }} id="csv-upload" />
        <label htmlFor="csv-upload" style={{ cursor: 'pointer', display: 'inline-block', padding: '0.75rem 1.5rem', borderRadius: '10px', backgroundColor: 'var(--accent-color)', color: 'white', fontWeight: 600 }}>
          Choose CSV File
        </label>
        {file && <p style={{ marginTop: '0.75rem', color: 'var(--text-primary)' }}>📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>}
      </div>

      {file && !preview && (
        <button onClick={handlePreview} disabled={previewLoading} style={{ padding: '0.75rem 2rem', borderRadius: '10px', border: 'none', backgroundColor: 'var(--accent-color)', color: 'white', fontWeight: 600, cursor: 'pointer', width: '100%', marginBottom: '1rem' }}>
          {previewLoading ? 'Analysing…' : 'Analyse CSV'}
        </button>
      )}

      {error && <div style={{ color: '#ef4444', backgroundColor: '#ef444415', borderRadius: '10px', padding: '0.75rem 1rem', marginBottom: '1rem' }}>{error}</div>}

      {/* Preview Summary */}
      {preview && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Preview Summary</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={statBoxStyle('#6366f1')}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#6366f1' }}>{preview.total_rows}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Total Rows</div>
            </div>
            <div style={statBoxStyle('#10b981')}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981' }}>{preview.valid_rows}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Valid / Will Import</div>
            </div>
            <div style={statBoxStyle('#f59e0b')}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b' }}>{preview.duplicate_db_rows + preview.duplicate_csv_rows}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Duplicates (skipped)</div>
            </div>
            <div style={statBoxStyle('#ef4444')}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ef4444' }}>{preview.invalid_rows}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Invalid (skipped)</div>
            </div>
          </div>

          {/* Sample rows */}
          {preview.sample?.length > 0 && (
            <div style={{ marginBottom: '1.5rem', overflow: 'auto' }}>
              <h4 style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Sample Valid Rows (up to 5)</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgba(128,128,128,0.05)' }}>
                    {Object.keys(preview.sample[0]).map(k => <th key={k} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(128,128,128,0.1)' }}>{k}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {preview.sample.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(128,128,128,0.07)' }}>
                      {Object.values(row).map((v, j) => <td key={j} style={{ padding: '0.5rem 0.75rem', color: 'var(--text-primary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String(v).slice(0, 50)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ backgroundColor: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            ✅ <strong>{preview.estimated_import}</strong> products will be imported. <strong>{preview.duplicate_db_rows + preview.duplicate_csv_rows + preview.invalid_rows}</strong> rows will be skipped.
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => { setPreview(null); }} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(128,128,128,0.3)', background: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 600 }}>
              Cancel
            </button>
            <button onClick={handleImport} disabled={importLoading || preview.estimated_import === 0} style={{ flex: 2, padding: '0.75rem', borderRadius: '10px', border: 'none', backgroundColor: '#10b981', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '1rem', opacity: preview.estimated_import === 0 ? 0.5 : 1 }}>
              {importLoading ? 'Importing…' : `Confirm Import (${preview.estimated_import} products)`}
            </button>
          </div>
        </div>
      )}

      {/* Import Result */}
      {result && (
        <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', padding: '2rem', border: '1px solid rgba(16,185,129,0.3)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#10b981' }}>✅ Import Complete</h3>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div><span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>{result.imported}</span><p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Imported</p></div>
            <div><span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f59e0b' }}>{result.skipped}</span><p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Skipped</p></div>
            <div><span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ef4444' }}>{result.errors}</span><p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Errors</p></div>
          </div>
          <div style={{ marginTop: '1.5rem', backgroundColor: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)', borderRadius: '10px', padding: '0.75rem', fontSize: '0.85rem' }}>
            ⚠️ <strong>Note:</strong> If you imported a large batch, the recommendation model should be retrained. Go to Analytics → Recommendation Model to request retraining.
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminImportPage;
