import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';

const BACKEND_URL = "https://shopai-backend-lsgy.onrender.com";

const ACTION_LABELS = {
  product_created: { label: 'Product Created', color: '#10b981' },
  product_edited: { label: 'Product Edited', color: '#6366f1' },
  product_deleted: { label: 'Product Deleted', color: '#ef4444' },
  csv_imported: { label: 'CSV Imported', color: '#f59e0b' },
  category_renamed: { label: 'Category Renamed', color: '#06b6d4' },
  category_deleted: { label: 'Category Deleted', color: '#ef4444' },
  retrain_requested: { label: 'Retrain Requested', color: '#8b5cf6' },
};

const AdminAuditPage = () => {
  const { session } = useAuth();
  const headers = { Authorization: `Bearer ${session?.access_token}` };

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetchLogs = useCallback(() => {
    setLoading(true);
    fetch(`${BACKEND_URL}/admin/audit?page=${page}&limit=20`, { headers })
      .then(r => r.json())
      .then(d => { setLogs(d.logs || []); setTotal(d.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, session]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const toggleExpand = (id) => setExpanded(v => v === id ? null : id);

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>📋 Audit Logs</h2>

      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(128,128,128,0.1)' }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Loading…</p>
        ) : logs.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No audit records yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.1)', backgroundColor: 'rgba(128,128,128,0.04)' }}>
                {['Timestamp', 'Admin', 'Action', 'Target', ''].map(h => (
                  <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => {
                const info = ACTION_LABELS[log.action] || { label: log.action, color: '#94a3b8' };
                return (
                  <React.Fragment key={log.id}>
                    <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.07)', cursor: 'pointer' }} onClick={() => toggleExpand(log.id)}>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)' }}>{log.admin_email || '—'}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{ padding: '0.25rem 0.6rem', borderRadius: '99px', backgroundColor: `${info.color}22`, color: info.color, fontWeight: 600, fontSize: '0.75rem' }}>
                          {info.label}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.target_id || log.target_type || '—'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--accent-color)', fontSize: '0.8rem' }}>
                        {expanded === log.id ? '▲ Less' : '▼ More'}
                      </td>
                    </tr>
                    {expanded === log.id && (
                      <tr style={{ backgroundColor: 'rgba(128,128,128,0.03)' }}>
                        <td colSpan={5} style={{ padding: '1rem 1.5rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {log.ip_address && <p><strong>IP:</strong> {log.ip_address}</p>}
                            {log.user_agent && <p><strong>User Agent:</strong> {log.user_agent}</p>}
                            {log.metadata && Object.keys(log.metadata).length > 0 && (
                              <details>
                                <summary style={{ cursor: 'pointer', color: 'var(--accent-color)' }}>Metadata</summary>
                                <pre style={{ marginTop: '0.5rem', backgroundColor: 'rgba(128,128,128,0.05)', borderRadius: '8px', padding: '0.75rem', overflowX: 'auto', fontSize: '0.78rem', color: 'var(--text-primary)' }}>
                                  {JSON.stringify(log.metadata, null, 2)}
                                </pre>
                              </details>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Pagination currentPage={page} totalCount={total} limit={20} onPageChange={setPage} />
    </div>
  );
};

export default AdminAuditPage;
