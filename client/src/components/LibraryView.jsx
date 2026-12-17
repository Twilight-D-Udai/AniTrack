import React from 'react';
import { Search, LayoutGrid, List, Heart } from 'lucide-react';
import TitleCard from './TitleCard';

const MEDIA_FILTERS = [
  { id: 'all', label: 'All Media' },
  { id: 'anime', label: 'Anime' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv_series', label: 'TV Series' },
];

export default function LibraryView({
  titles,
  categories,
  tags,
  filters,
  setFilters,
  viewMode,
  setViewMode,
  preferences,
  onIncrement,
  onToggleFavorite,
  onEdit,
  onDelete,
}) {
  return (
    <div>
      <div className="pill-tabs">
        {MEDIA_FILTERS.map((m) => (
          <button
            key={m.id}
            className={`pill ${filters.media_type === m.id ? 'active' : ''}`}
            onClick={() => setFilters({ ...filters, media_type: m.id })}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            className="input"
            placeholder="Search titles, genres, notes..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        <select
          className="select"
          style={{ width: 155 }}
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="all">All Statuses</option>
          <option value="watching">Watching</option>
          <option value="completed">Completed</option>
          <option value="plan_to_watch">Plan to Watch</option>
          <option value="on_hold">On Hold</option>
          <option value="dropped">Dropped</option>
        </select>

        <select
          className="select"
          style={{ width: 165 }}
          value={filters.category_id}
          onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 145 }}
          value={filters.tag_id}
          onChange={(e) => setFilters({ ...filters, tag_id: e.target.value })}
        >
          <option value="">All Tags</option>
          {tags.map((t) => (
            <option key={t.id} value={t.id}>
              #{t.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 155 }}
          value={filters.sort}
          onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
        >
          <option value="updated_at">Recently Updated</option>
          <option value="rating">Highest Rated</option>
          <option value="personal_rank">Personal Rank</option>
          <option value="progress">Progress %</option>
          <option value="title">Title (A-Z)</option>
          <option value="release_year">Release Year</option>
        </select>

        <button
          className={`btn ${filters.favorite ? 'btn-primary' : ''}`}
          onClick={() => setFilters({ ...filters, favorite: !filters.favorite })}
          title="Favorites Only"
        >
          <Heart size={15} fill={filters.favorite ? '#fff' : 'none'} /> Favorites
        </button>

        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className={`btn btn-icon ${viewMode === 'grid' ? 'btn-primary' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            className={`btn btn-icon ${viewMode === 'list' ? 'btn-primary' : ''}`}
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {titles.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 6 }}>No matching titles</p>
          <p style={{ fontSize: '0.85rem' }}>
            Try adjusting your filters or click &ldquo;Add Title&rdquo; to expand your library.
          </p>
        </div>
      ) : viewMode === 'list' ? (
        <div className="titles-list">
          {titles.map((item) => (
            <TitleCard
              key={item.id}
              item={item}
              viewMode="list"
              compact={preferences?.compact_mode}
              hideSpoilers={preferences?.hide_spoilers}
              onIncrement={onIncrement}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className={`titles-grid ${preferences?.compact_mode ? 'compact' : ''}`}>
          {titles.map((item) => (
            <TitleCard
              key={item.id}
              item={item}
              viewMode="grid"
              compact={preferences?.compact_mode}
              hideSpoilers={preferences?.hide_spoilers}
              onIncrement={onIncrement}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
