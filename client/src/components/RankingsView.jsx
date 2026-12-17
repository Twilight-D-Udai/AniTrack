import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Star, Trophy, Plus } from 'lucide-react';

const MEDIA_LABELS = {
  anime: 'Anime',
  movie: 'Movie',
  tv_series: 'TV Series',
};

export default function RankingsView({ titles, onReorder, onAssignRank }) {
  const [mediaFilter, setMediaFilter] = useState('all');

  const ranked = titles
    .filter((t) => t.personal_rank !== null && t.personal_rank !== undefined)
    .filter((t) => (mediaFilter === 'all' ? true : t.media_type === mediaFilter))
    .sort((a, b) => a.personal_rank - b.personal_rank);

  const unranked = titles
    .filter((t) => t.personal_rank === null || t.personal_rank === undefined)
    .filter((t) => (mediaFilter === 'all' ? true : t.media_type === mediaFilter))
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= ranked.length) return;
    const allRanked = titles
      .filter((t) => t.personal_rank !== null && t.personal_rank !== undefined)
      .sort((a, b) => a.personal_rank - b.personal_rank);

    const idA = ranked[index].id;
    const idB = ranked[target].id;
    const idxA = allRanked.findIndex((t) => t.id === idA);
    const idxB = allRanked.findIndex((t) => t.id === idB);

    const copy = [...allRanked];
    [copy[idxA], copy[idxB]] = [copy[idxB], copy[idxA]];
    onReorder(copy.map((t) => t.id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="pill-tabs" style={{ marginBottom: 0 }}>
        {[
          { id: 'all', label: 'All Ranked' },
          { id: 'anime', label: 'Anime' },
          { id: 'movie', label: 'Movies' },
          { id: 'tv_series', label: 'TV Series' },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`pill ${mediaFilter === tab.id ? 'active' : ''}`}
            onClick={() => setMediaFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Trophy size={18} color="#f59e0b" />
          <h3 style={{ margin: 0 }}>Personal Top Rankings</h3>
        </div>

        {ranked.length === 0 ? (
          <div className="empty-state">
            No ranked titles yet. Add a title from &ldquo;Unranked&rdquo; below to start your leaderboard.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ranked.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      background:
                        item.personal_rank <= 3
                          ? 'rgba(245, 158, 11, 0.22)'
                          : 'rgba(255, 255, 255, 0.06)',
                      color: item.personal_rank <= 3 ? '#fcd34d' : '#d1d5db',
                    }}
                  >
                    #{item.personal_rank}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', gap: 8 }}>
                      <span>{MEDIA_LABELS[item.media_type]}</span>
                      {item.release_year && <span>• {item.release_year}</span>}
                      {item.genre && <span>• {item.genre}</span>}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                    <Star size={14} color="#f59e0b" fill={item.rating ? '#f59e0b' : 'none'} />
                    <span>{item.rating ?? '—'}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      className="btn btn-sm btn-icon"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      title="Move Up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      className="btn btn-sm btn-icon"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === ranked.length - 1}
                      title="Move Down"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {unranked.length > 0 && (
        <div className="panel">
          <h3>Unranked Titles (Quick Add to Leaderboard)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {unranked.map((item) => (
              <div
                key={item.id}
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
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {MEDIA_LABELS[item.media_type]} • Rating: {item.rating ?? '—'}
                  </div>
                </div>
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => onAssignRank(item)}
                  title="Add to Rankings"
                >
                  <Plus size={13} /> Rank
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
