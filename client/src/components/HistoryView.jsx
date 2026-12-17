import React, { useState } from 'react';
import { Clock, PlusCircle, Trash2 } from 'lucide-react';

const ACTION_LABELS = {
  watched_episode: 'Watched Episode',
  completed: 'Completed',
  started: 'Started Watching',
  rewatched: 'Rewatched',
};

export default function HistoryView({ history, titles, onLogHistory, onDeleteHistory }) {
  const [titleId, setTitleId] = useState(titles[0]?.id || '');
  const [action, setAction] = useState('watched_episode');
  const [episode, setEpisode] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titleId) return;
    await onLogHistory({
      title_id: Number(titleId),
      action,
      episode_number: episode === '' ? null : Number(episode),
      notes: notes.trim(),
    });
    setEpisode('');
    setNotes('');
  };

  // Group history entries by YYYY-MM-DD
  const grouped = history.reduce((acc, item) => {
    const day = new Date(item.watched_at).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <PlusCircle size={18} color="var(--accent)" />
          <h3 style={{ margin: 0 }}>Log Watch Activity</h3>
        </div>
        <form
          onSubmit={handleSubmit}
          style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 100px 2fr auto', gap: 10, alignItems: 'center' }}
        >
          <select className="select" value={titleId} onChange={(e) => setTitleId(e.target.value)} required>
            <option value="">Select title...</option>
            {titles.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <select className="select" value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="watched_episode">Watched Episode</option>
            <option value="completed">Completed</option>
            <option value="started">Started</option>
            <option value="rewatched">Rewatched</option>
          </select>

          <input
            type="number"
            min="1"
            className="input"
            placeholder="Ep #"
            value={episode}
            onChange={(e) => setEpisode(e.target.value)}
          />

          <input
            className="input"
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <button type="submit" className="btn btn-primary">
            Log
          </button>
        </form>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="empty-state">No watch history recorded yet.</div>
      ) : (
        Object.entries(grouped).map(([day, entries]) => (
          <div key={day} className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              <Clock size={15} />
              <span>{day}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {entries.map((entry) => (
                <div
                  key={entry.id}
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
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 600 }}>{entry.title_name}</span>
                      <span className={`badge badge-${entry.media_type}`}>{entry.media_type.replace('_', ' ')}</span>
                      <span className="badge" style={{ background: 'var(--accent-soft)', color: '#e0e7ff' }}>
                        {ACTION_LABELS[entry.action] || entry.action}
                        {entry.episode_number ? ` • Ep ${entry.episode_number}` : ''}
                      </span>
                    </div>
                    {entry.notes && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                        {entry.notes}
                      </div>
                    )}
                  </div>
                  <button
                    className="btn btn-sm btn-icon btn-danger"
                    onClick={() => onDeleteHistory(entry.id)}
                    title="Delete entry"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
