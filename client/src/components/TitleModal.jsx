import React, { useState } from 'react';
import { X, Search } from 'lucide-react';
import { api } from '../api/client';

export default function TitleModal({ initial, categories, tags, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    media_type: initial?.media_type || 'anime',
    status: initial?.status || 'plan_to_watch',
    current_episode: initial?.current_episode ?? 0,
    total_episodes: initial?.total_episodes ?? '',
    current_season: initial?.current_season ?? 1,
    total_seasons: initial?.total_seasons ?? 1,
    rating: initial?.rating ?? '',
    personal_rank: initial?.personal_rank ?? '',
    is_favorite: initial?.is_favorite ?? false,
    release_year: initial?.release_year ?? '',
    genre: initial?.genre || '',
    poster_url: initial?.poster_url || '',
    notes: initial?.notes || '',
    category_ids: initial?.categories?.map((c) => c.id) || [],
    tag_ids: initial?.tags?.map((t) => t.id) || [],
  });

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResults, setLookupResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async () => {
    if (!lookupQuery.trim()) return;
    setSearching(true);
    setError('');
    try {
      const results = await api.externalSearch(lookupQuery.trim(), form.media_type);
      setLookupResults(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const applyLookup = (item) => {
    setForm((prev) => ({
      ...prev,
      title: item.title || prev.title,
      media_type: item.media_type || prev.media_type,
      total_episodes: item.total_episodes ?? prev.total_episodes,
      total_seasons: item.total_seasons ?? prev.total_seasons,
      release_year: item.release_year ?? prev.release_year,
      genre: item.genre || prev.genre,
      poster_url: item.poster_url || prev.poster_url,
      notes: prev.notes || item.notes || '',
    }));
    setLookupResults([]);
  };

  const toggleId = (key, id) => {
    setForm((prev) => {
      const exists = prev[key].includes(id);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((x) => x !== id) : [...prev[key], id],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        ...form,
        total_episodes: form.total_episodes === '' ? null : Number(form.total_episodes),
        total_seasons: form.total_seasons === '' ? null : Number(form.total_seasons),
        rating: form.rating === '' ? null : Number(form.rating),
        personal_rank: form.personal_rank === '' ? null : Number(form.personal_rank),
        release_year: form.release_year === '' ? null : Number(form.release_year),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {initial ? 'Edit Title' : 'Add to Library'}
          </h3>
          <button className="btn btn-sm btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {!initial && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Auto-fill from{' '}
              {form.media_type === 'anime'
                ? 'AniList'
                : form.media_type === 'tv_series'
                ? 'TVMaze'
                : 'Movies Catalog'}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleLookup();
                  }
                }}
                placeholder={`Search ${form.media_type.replace('_', ' ')} online...`}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleLookup}
                disabled={searching}
              >
                <Search size={14} /> {searching ? '...' : 'Find'}
              </button>
            </div>

            {lookupResults.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  marginTop: 10,
                  maxHeight: 190,
                  overflowY: 'auto',
                }}
              >
                {lookupResults.map((r) => (
                  <button
                    type="button"
                    key={r.external_id}
                    onClick={() => applyLookup(r)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: 6,
                      borderRadius: 8,
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-card)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {r.poster_url ? (
                      <img
                        src={r.poster_url}
                        alt=""
                        style={{ width: 32, height: 44, objectFit: 'cover', borderRadius: 4 }}
                      />
                    ) : null}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{r.title}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                        {r.release_year || 'N/A'} • {r.total_episodes ? `${r.total_episodes} eps` : r.source}
                        {r.genre ? ` • ${r.genre}` : ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.16)',
              color: '#fca5a5',
              padding: '8px 12px',
              borderRadius: 8,
              marginBottom: 14,
              fontSize: '0.84rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <label>Title *</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Frieren: Beyond Journey's End"
              required
            />
          </div>

          <div className="form-field">
            <label>Media Type</label>
            <select
              className="select"
              value={form.media_type}
              onChange={(e) => setForm({ ...form, media_type: e.target.value })}
            >
              <option value="anime">Anime</option>
              <option value="movie">Movie</option>
              <option value="tv_series">TV Series</option>
            </select>
          </div>

          <div className="form-field">
            <label>Status</label>
            <select
              className="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
              <option value="plan_to_watch">Plan to Watch</option>
              <option value="on_hold">On Hold</option>
              <option value="dropped">Dropped</option>
            </select>
          </div>

          <div className="form-field">
            <label>Current Episode</label>
            <input
              type="number"
              min="0"
              className="input"
              value={form.current_episode}
              onChange={(e) => setForm({ ...form, current_episode: Number(e.target.value) })}
            />
          </div>

          <div className="form-field">
            <label>Total Episodes</label>
            <input
              type="number"
              min="0"
              className="input"
              value={form.total_episodes}
              onChange={(e) => setForm({ ...form, total_episodes: e.target.value })}
              placeholder="Optional"
            />
          </div>

          <div className="form-field">
            <label>Current Season</label>
            <input
              type="number"
              min="1"
              className="input"
              value={form.current_season}
              onChange={(e) => setForm({ ...form, current_season: Number(e.target.value) })}
            />
          </div>

          <div className="form-field">
            <label>Total Seasons</label>
            <input
              type="number"
              min="1"
              className="input"
              value={form.total_seasons}
              onChange={(e) => setForm({ ...form, total_seasons: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>Personal Rating (0 - 10)</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.5"
              className="input"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
              placeholder="e.g. 9.5"
            />
          </div>

          <div className="form-field">
            <label>Personal Rank (#)</label>
            <input
              type="number"
              min="1"
              className="input"
              value={form.personal_rank}
              onChange={(e) => setForm({ ...form, personal_rank: e.target.value })}
              placeholder="Optional (e.g. 1)"
            />
          </div>

          <div className="form-field">
            <label>Release Year</label>
            <input
              type="number"
              className="input"
              value={form.release_year}
              onChange={(e) => setForm({ ...form, release_year: e.target.value })}
              placeholder="e.g. 2024"
            />
          </div>

          <div className="form-field">
            <label>Genres (comma-separated)</label>
            <input
              className="input"
              value={form.genre}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              placeholder="Sci-Fi, Drama, Action"
            />
          </div>

          <div className="form-field full">
            <label>Poster Image URL (optional)</label>
            <input
              className="input"
              value={form.poster_url}
              onChange={(e) => setForm({ ...form, poster_url: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="form-field full">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.is_favorite}
                onChange={(e) => setForm({ ...form, is_favorite: e.target.checked })}
              />
              Mark as Favorite
            </label>
          </div>

          {categories.length > 0 && (
            <div className="form-field full">
              <label>Custom Categories</label>
              <div className="chip-select">
                {categories.map((cat) => {
                  const selected = form.category_ids.includes(cat.id);
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      className={`chip ${selected ? 'selected' : ''}`}
                      style={selected ? { background: cat.color } : undefined}
                      onClick={() => toggleId('category_ids', cat.id)}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tags.length > 0 && (
            <div className="form-field full">
              <label>Tags</label>
              <div className="chip-select">
                {tags.map((tag) => {
                  const selected = form.tag_ids.includes(tag.id);
                  return (
                    <button
                      type="button"
                      key={tag.id}
                      className={`chip ${selected ? 'selected' : ''}`}
                      style={selected ? { background: tag.color } : undefined}
                      onClick={() => toggleId('tag_ids', tag.id)}
                    >
                      #{tag.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="form-field full">
            <label>Notes / Review</label>
            <textarea
              rows={3}
              className="textarea"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Personal thoughts, where you left off, or spoiler notes..."
            />
          </div>

          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initial ? 'Save Changes' : 'Add Title'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
