import React from 'react';
import { Link } from 'react-router-dom';

const PlaceholderPage = ({ title }) => {
  return (
    <div className="container py-5 text-center d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div style={{ background: 'var(--bg-white)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-card)', padding: '60px 40px', maxWidth: '500px', width: '100%' }}>
        <i className="bi bi-wrench-adjustable-circle" style={{ fontSize: '3rem', color: 'var(--primary)', display: 'block', marginBottom: '20px' }}></i>
        <h1 className="section-heading mb-2">{title}</h1>
        <p className="section-sub mb-4">This page is coming soon. We're working on it!</p>
        <Link to="/" className="btn-primary-solid">← Back to Home</Link>
      </div>
    </div>
  );
};

export default PlaceholderPage;
