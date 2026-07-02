import React from 'react';

const Pagination = ({ currentPage, totalCount, limit, onPageChange }) => {
  const totalPages = Math.ceil(totalCount / limit);
  if (totalPages <= 1) return null;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '3rem' }}>
      <button 
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--accent-color)', backgroundColor: currentPage === 1 ? 'transparent' : 'var(--accent-color)', color: currentPage === 1 ? 'var(--text-secondary)' : 'white', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
      >
        Previous
      </button>
      
      <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>
        Page {currentPage} of {totalPages}
      </span>
      
      <button 
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--accent-color)', backgroundColor: currentPage === totalPages ? 'transparent' : 'var(--accent-color)', color: currentPage === totalPages ? 'var(--text-secondary)' : 'white', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
