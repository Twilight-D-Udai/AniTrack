import React from 'react';
import { Star, Plus, Heart, Edit2, Trash2 } from 'lucide-react';

const MEDIA_LABELS = {
  anime: 'Anime',
  movie: 'Movie',
  tv_series: 'TV Series',
};

const STATUS_LABELS = {
  watching: 'Watching',
  completed: 'Completed',
  plan_to_watch: 'Plan to Watch',
  on_hold: 'On Hold',
  dropped: 'Dropped',
};

export default function TitleCard({
  item,
  viewMode,
  compact,
  hideSpoilers,
  onIncrement,
  onToggleFavorite,
  onEdit,
  onDelete,
}) {
  const totalEp = item.total_episodes;
  const pct = totalEp ? Math.min(100, Math.round((item.current_episode / totalEp) * 100)) : 0;
  const canIncrement = !totalEp || item.current_episode < totalEp;

  if (viewMode === 'list') {
    return (
      <div className="list-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600 }}>{item.title}</span>
            {item.personal_rank && (
              <span className="badge" style={{ background: 'rgba(245,158,11,0.2)', color: '#fcd34d' }}>
                #{item.personal_rank}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {item.release_year ? `${item.release_year} • ` : ''}
            {item.genre || 'No genre'}
          </div>
        </div>

        <div>
          <span className={`badge badge-${item.media_type}`}>{MEDIA_LABELS[item.media_type]}</span>
        </div>

        <div>
          <span className={`badge status-${item.status}`}>{STATUS_LABELS[item.status]}</span>
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
            <span>
              Ep {item.current_episode}
              {totalEp ? ` / ${totalEp}` : ''}
            </span>
            {totalEp ? <span>{pct}%</span> : null}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${totalEp ? pct : 35}%` }} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Star size={14} color="#f59e0b" fill={item.rating ? '#f59e0b' : 'none'} />
          <span style={{ fontWeight: 600 }}>{item.rating ?? '—'}</span>
        </div>

        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
          {canIncrement && (
            <button
              className="btn btn-sm btn-primary"
              onClick={() => onIncrement(item)}
              title="Watched +1 Episode"
            >
              <Plus size={14} /> 1
            </button>
          )}
          <button
            className="btn btn-sm btn-icon"
            onClick={() => onToggleFavorite(item)}
            title="Toggle Favorite"
          >
            <Heart
              size={14}
              color={item.is_favorite ? '#ef4444' : 'currentColor'}
              fill={item.is_favorite ? '#ef4444' : 'none'}
            />
          </button>
          <button className="btn btn-sm btn-icon" onClick={() => onEdit(item)} title="Edit">
            <Edit2 size={14} />
          </button>
          <button className="btn btn-sm btn-icon btn-danger" onClick={() => onDelete(item)} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`card ${compact ? 'card-compact' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <span className={`badge badge-${item.media_type}`}>{MEDIA_LABELS[item.media_type]}</span>
          <span className={`badge status-${item.status}`}>{STATUS_LABELS[item.status]}</span>
          {item.personal_rank && (
            <span className="badge" style={{ background: 'rgba(245,158,11,0.2)', color: '#fcd34d' }}>
              #{item.personal_rank}
            </span>
          )}
        </div>
        <button
          className="btn btn-sm btn-icon"
          onClick={() => onToggleFavorite(item)}
          title="Toggle Favorite"
          style={{ border: 'none', background: 'transparent' }}
        >
          <Heart
            size={16}
            color={item.is_favorite ? '#ef4444' : '#6b7280'}
            fill={item.is_favorite ? '#ef4444' : 'none'}
          />
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        {item.poster_url && (
          <img
            src={item.poster_url}
            alt={item.title}
            style={{
              width: 56,
              height: 80,
              objectFit: 'cover',
              borderRadius: 8,
              flexShrink: 0,
              border: '1px solid var(--border-color)',
            }}
          />
        )}
        <div style={{ minWidth: 0 }}>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 2 }}>{item.title}</h3>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {item.release_year ? `${item.release_year}` : 'Year N/A'}
            {item.genre ? ` • ${item.genre}` : ''}
          </div>
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
            marginBottom: 5,
          }}
        >
          <span>
            {item.media_type === 'movie'
              ? item.current_episode >= 1
                ? 'Watched'
                : 'Unwatched'
              : `Season ${item.current_season}${item.total_seasons ? `/${item.total_seasons}` : ''} • Ep ${item.current_episode}${totalEp ? `/${totalEp}` : ''}`}
          </span>
          {totalEp ? <span>{pct}%</span> : null}
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${totalEp ? pct : item.current_episode > 0 ? 40 : 0}%` }} />
        </div>
      </div>

      {!hideSpoilers && item.notes && !compact && (
        <p
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item.notes}
        </p>
      )}

      {(item.categories?.length > 0 || item.tags?.length > 0) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {item.categories?.map((c) => (
            <span
              key={`c-${c.id}`}
              className="badge"
              style={{ background: `${c.color}26`, color: c.color, border: `1px solid ${c.color}55` }}
            >
              {c.name}
            </span>
          ))}
          {item.tags?.map((t) => (
            <span
              key={`t-${t.id}`}
              className="badge"
              style={{ background: 'rgba(255,255,255,0.06)', color: '#d1d5db' }}
            >
              #{t.name}
            </span>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 'auto',
          paddingTop: 6,
          borderTop: '1px solid var(--border-color)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, fontSize: '0.88rem' }}>
          <Star size={15} color="#f59e0b" fill={item.rating ? '#f59e0b' : 'none'} />
          <span>{item.rating !== null ? `${item.rating} / 10` : 'Unrated'}</span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {canIncrement && (
            <button
              className="btn btn-sm btn-primary"
              onClick={() => onIncrement(item)}
              title="Log +1 watched"
            >
              <Plus size={14} /> {item.media_type === 'movie' ? 'Watch' : '1 Ep'}
            </button>
          )}
          <button className="btn btn-sm btn-icon" onClick={() => onEdit(item)} title="Edit">
            <Edit2 size={14} />
          </button>
          <button className="btn btn-sm btn-icon btn-danger" onClick={() => onDelete(item)} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
