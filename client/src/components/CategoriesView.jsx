import React, { useState } from 'react';
import { FolderPlus, Tag, Trash2, ArrowRight } from 'lucide-react';

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6', '#ef4444'];

export default function CategoriesView({
  categories,
  tags,
  onCreateCategory,
  onDeleteCategory,
  onCreateTag,
  onDeleteTag,
  onFilterByCategory,
  onFilterByTag,
}) {
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catColor, setCatColor] = useState('#6366f1');

  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState('#8b5cf6');

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await onCreateCategory({ name: catName.trim(), description: catDesc.trim(), color: catColor });
    setCatName('');
    setCatDesc('');
  };

  const handleTagSubmit = async (e) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    await onCreateTag({ name: tagName.trim(), color: tagColor });
    setTagName('');
  };

  return (
    <div className="stats-two-col">
      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <FolderPlus size={18} color="var(--accent)" />
          <h3 style={{ margin: 0 }}>Custom Categories & Lists</h3>
        </div>

        <form onSubmit={handleCatSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          <input
            className="input"
            placeholder="New category name (e.g. Weekend Binge)"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Short description (optional)"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCatColor(c)}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: c,
                    border: catColor === c ? '2px solid #fff' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Create Category
            </button>
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {categories.map((cat) => (
            <div
              key={cat.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: cat.color,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {cat.name}{' '}
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                      ({cat.title_count} titles)
                    </span>
                  </div>
                  {cat.description && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{cat.description}</div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn btn-sm"
                  onClick={() => onFilterByCategory(cat.id)}
                  title="View titles in this category"
                >
                  View <ArrowRight size={13} />
                </button>
                <button
                  className="btn btn-sm btn-icon btn-danger"
                  onClick={() => onDeleteCategory(cat.id)}
                  title="Delete category"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Tag size={18} color="var(--accent)" />
          <h3 style={{ margin: 0 }}>Custom Tags</h3>
        </div>

        <form onSubmit={handleTagSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
          <input
            className="input"
            placeholder="New tag name (e.g. Mind-Bending, IMAX)"
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            required
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setTagColor(c)}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: c,
                    border: tagColor === c ? '2px solid #fff' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Create Tag
            </button>
          </div>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {tags.map((tag) => (
            <div
              key={tag.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 10px',
                borderRadius: 999,
                background: `${tag.color}20`,
                border: `1px solid ${tag.color}55`,
              }}
            >
              <button
                type="button"
                onClick={() => onFilterByTag(tag.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#f3f4f6',
                }}
              >
                #{tag.name} ({tag.title_count})
              </button>
              <button
                type="button"
                onClick={() => onDeleteTag(tag.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#fca5a5',
                  display: 'grid',
                  placeItems: 'center',
                }}
                title="Delete tag"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
