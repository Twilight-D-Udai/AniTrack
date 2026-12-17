import React, { useState } from 'react';
import { Check } from 'lucide-react';

const ACCENT_PRESETS = [
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Violet', value: '#8b5cf6' },
  { label: 'Rose', value: '#ec4899' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Cyan', value: '#06b6d4' },
];

export default function SettingsView({ preferences, onSave }) {
  const [form, setForm] = useState({
    display_name: preferences?.display_name || 'Collector',
    accent_color: preferences?.accent_color || '#6366f1',
    default_view: preferences?.default_view || 'grid',
    default_media_type: preferences?.default_media_type || 'all',
    compact_mode: preferences?.compact_mode || false,
    hide_spoilers: preferences?.hide_spoilers || false,
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="panel" style={{ maxWidth: 640 }}>
      <h3>User Customization & Preferences</h3>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-field full">
          <label>Display Name</label>
          <input
            className="input"
            value={form.display_name}
            onChange={(e) => setForm({ ...form, display_name: e.target.value })}
          />
        </div>

        <div className="form-field full">
          <label>Accent Theme Color</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {ACCENT_PRESETS.map((p) => (
              <button
                type="button"
                key={p.value}
                onClick={() => setForm({ ...form, accent_color: p.value })}
                className="btn btn-sm"
                style={{
                  borderColor: form.accent_color === p.value ? '#fff' : 'var(--border-color)',
                  background: form.accent_color === p.value ? `${p.value}33` : 'var(--bg-input)',
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: p.value,
                  }}
                />
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label>Default Library View</label>
          <select
            className="select"
            value={form.default_view}
            onChange={(e) => setForm({ ...form, default_view: e.target.value })}
          >
            <option value="grid">Grid View</option>
            <option value="list">List View</option>
          </select>
        </div>

        <div className="form-field">
          <label>Default Media Filter</label>
          <select
            className="select"
            value={form.default_media_type}
            onChange={(e) => setForm({ ...form, default_media_type: e.target.value })}
          >
            <option value="all">All Media</option>
            <option value="anime">Anime</option>
            <option value="movie">Movies</option>
            <option value="tv_series">TV Series</option>
          </select>
        </div>

        <div className="form-field full">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.compact_mode}
              onChange={(e) => setForm({ ...form, compact_mode: e.target.checked })}
            />
            Compact Card Density
          </label>
        </div>

        <div className="form-field full">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.hide_spoilers}
              onChange={(e) => setForm({ ...form, hide_spoilers: e.target.checked })}
            />
            Hide Personal Notes / Spoilers in Library Cards
          </label>
        </div>

        <div className="form-field full" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <button type="submit" className="btn btn-primary">
            Save Preferences
          </button>
          {saved && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--success)', fontSize: '0.85rem' }}>
              <Check size={15} /> Preferences saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
