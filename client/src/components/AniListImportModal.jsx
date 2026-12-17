import React, { useState } from 'react';
import { X, Download } from 'lucide-react';
import { api } from '../api/client';

export default function AniListImportModal({ onImported, onClose }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleImport = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.importAniList(username.trim());
      setResult(res);
      await onImported();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Import Public AniList</h3>
          <button className="btn btn-sm btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
          Enter any public AniList username to import their anime list (progress, status, ratings,
          genres, and cover posters) into your AniTrack library.
        </p>

        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.16)',
              color: '#fca5a5',
              padding: '8px 12px',
              borderRadius: 8,
              marginBottom: 12,
              fontSize: '0.84rem',
            }}
          >
            {error}
          </div>
        )}

        {result && (
          <div
            style={{
              background: 'rgba(16,185,129,0.16)',
              color: '#6ee7b7',
              padding: '10px 12px',
              borderRadius: 8,
              marginBottom: 12,
              fontSize: '0.84rem',
            }}
          >
            Imported <strong>{result.imported}</strong> anime from <strong>{result.username}</strong>{' '}
            ({result.skipped} already in library).
          </div>
        )}

        <form onSubmit={handleImport} style={{ display: 'flex', gap: 10 }}>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="AniList username"
            required
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Download size={15} /> {loading ? 'Importing...' : 'Import'}
          </button>
        </form>
      </div>
    </div>
  );
}
