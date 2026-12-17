import React from 'react';

export default function StatsView({ stats }) {
  if (!stats) {
    return <div className="empty-state">Loading statistics...</div>;
  }

  const { summary, byMediaType, byStatus, ratingDistribution, topGenres, topTags, recentActivity } =
    stats;

  const maxStatus = Math.max(1, ...byStatus.map((s) => s.count));
  const maxRatingCount = Math.max(1, ...ratingDistribution.map((r) => r.count));
  const maxActivity = Math.max(1, ...recentActivity.map((a) => a.count));

  const mediaCards = [
    { key: 'anime', label: 'Anime', color: '#8b5cf6' },
    { key: 'movie', label: 'Movies', color: '#f59e0b' },
    { key: 'tv_series', label: 'TV Series', color: '#06b6d4' },
  ];

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Titles</div>
          <div className="kpi-value">{summary.totalTitles}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Episodes Watched</div>
          <div className="kpi-value">{summary.totalEpisodesWatched}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Completion Rate</div>
          <div className="kpi-value">{summary.completionRate}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Average Rating</div>
          <div className="kpi-value">{summary.averageRating || '—'} / 10</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Favorites</div>
          <div className="kpi-value">{summary.favoritesCount}</div>
        </div>
      </div>

      <div className="stats-two-col">
        <div className="panel">
          <h3>Collection by Media Type</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mediaCards.map((m) => {
              const data = byMediaType[m.key];
              const pct = summary.totalTitles
                ? Math.round((data.count / summary.totalTitles) * 100)
                : 0;
              return (
                <div key={m.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 5 }}>
                    <span style={{ fontWeight: 600 }}>{m.label}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {data.count} titles • {data.completed} completed • Avg {data.avgRating || '—'}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: m.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <h3>Watch Status Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {byStatus.map((s) => (
              <div key={s.status}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                  <span>{s.label}</span>
                  <span style={{ fontWeight: 600 }}>{s.count}</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.round((s.count / maxStatus) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="stats-two-col">
        <div className="panel">
          <h3>Rating Distribution (1–10)</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 160, paddingTop: 16 }}>
            {ratingDistribution.map((b) => {
              const h = Math.round((b.count / maxRatingCount) * 110);
              return (
                <div
                  key={b.rating}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    {b.count > 0 ? b.count : ''}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      height: Math.max(4, h),
                      borderRadius: '6px 6px 2px 2px',
                      background: b.count > 0 ? 'var(--accent)' : 'rgba(255,255,255,0.06)',
                    }}
                  />
                  <span style={{ fontSize: '0.76rem', fontWeight: 600 }}>{b.rating}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <h3>Top Genres & Tags</h3>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
              Genres
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {topGenres.map((g) => (
                <span key={g.name} className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: '#f3f4f6' }}>
                  {g.name} ({g.count})
                </span>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
              Custom Tags
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {topTags.map((t) => (
                <span
                  key={t.id}
                  className="badge"
                  style={{ background: `${t.color}24`, color: '#f3f4f6', border: `1px solid ${t.color}55` }}
                >
                  #{t.name} ({t.count})
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {recentActivity.length > 0 && (
        <div className="panel">
          <h3>Recent Watch Activity</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120, paddingTop: 12 }}>
            {recentActivity.map((a) => (
              <div
                key={a.date}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{a.count}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 38,
                    height: Math.max(8, Math.round((a.count / maxActivity) * 75)),
                    borderRadius: 6,
                    background: 'var(--success)',
                  }}
                />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                  {a.date.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
