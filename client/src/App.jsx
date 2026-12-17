import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Menu, Download } from 'lucide-react';
import { api, getAuthToken, setAuthToken } from './api/client';
import Sidebar from './components/Sidebar';
import LibraryView from './components/LibraryView';
import RankingsView from './components/RankingsView';
import CategoriesView from './components/CategoriesView';
import HistoryView from './components/HistoryView';
import StatsView from './components/StatsView';
import SettingsView from './components/SettingsView';
import TitleModal from './components/TitleModal';
import AuthScreen from './components/AuthScreen';
import AniListImportModal from './components/AniListImportModal';

const TAB_TITLES = {
  library: { title: 'Entertainment Library', sub: 'Manage your anime, movies, and TV series' },
  rankings: { title: 'Rankings & Favorites', sub: 'Curate your personal top-ranked titles' },
  categories: { title: 'Categories & Tags', sub: 'Organize custom lists and personal tags' },
  history: { title: 'Watch History', sub: 'Timeline of episodes and completed titles' },
  stats: { title: 'Statistics Dashboard', sub: 'Insights into your watching habits and ratings' },
  settings: { title: 'Preferences', sub: 'Personalize your AniTrack experience' },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [activeTab, setActiveTab] = useState('library');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [titles, setTitles] = useState([]);
  const [allTitles, setAllTitles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  const [filters, setFilters] = useState({
    search: '',
    media_type: 'all',
    status: 'all',
    category_id: '',
    tag_id: '',
    favorite: false,
    sort: 'updated_at',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    api
      .me()
      .then((u) => setUser(u))
      .catch(() => setAuthToken(null))
      .finally(() => setAuthChecked(true));
  }, []);

  const loadMetadata = useCallback(async () => {
    const [cats, tgs, hist, st, prefs, fullList] = await Promise.all([
      api.getCategories(),
      api.getTags(),
      api.getHistory(),
      api.getStats(),
      api.getPreferences(),
      api.getTitles(),
    ]);
    setCategories(cats);
    setTags(tgs);
    setHistory(hist);
    setStats(st);
    setPreferences(prefs);
    setAllTitles(fullList);
    return prefs;
  }, []);

  const loadFilteredTitles = useCallback(async () => {
    const list = await api.getTitles({
      ...filters,
      favorite: filters.favorite ? 'true' : undefined,
    });
    setTitles(list);
  }, [filters]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const prefs = await loadMetadata();
        if (prefs) {
          setViewMode(prefs.default_view || 'grid');
          setFilters((f) => ({ ...f, media_type: prefs.default_media_type || 'all' }));
          document.documentElement.style.setProperty('--accent', prefs.accent_color || '#6366f1');
        }
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [user, loadMetadata]);

  useEffect(() => {
    if (!user) return;
    loadFilteredTitles().catch((err) => setError(err.message));
  }, [user, loadFilteredTitles]);

  const refreshAll = async () => {
    await Promise.all([loadFilteredTitles(), loadMetadata()]);
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setTitles([]);
    setAllTitles([]);
    setCategories([]);
    setTags([]);
    setHistory([]);
    setStats(null);
    setPreferences(null);
    setError('');
  };

  if (!authChecked) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}>
        Loading AniTrack...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(u) => setUser(u)} />;
  }

  const handleSaveTitle = async (payload) => {
    if (editingTitle) {
      await api.updateTitle(editingTitle.id, payload);
    } else {
      await api.createTitle(payload);
    }
    setModalOpen(false);
    setEditingTitle(null);
    await refreshAll();
  };

  const handleIncrement = async (item) => {
    await api.incrementProgress(item.id, { delta: 1 });
    await refreshAll();
  };

  const handleToggleFavorite = async (item) => {
    await api.updateTitle(item.id, { is_favorite: !item.is_favorite });
    await refreshAll();
  };

  const handleDeleteTitle = async (item) => {
    await api.deleteTitle(item.id);
    await refreshAll();
  };

  const handleReorderRankings = async (orderedIds) => {
    await api.reorderRankings(orderedIds);
    await refreshAll();
  };

  const handleAssignRank = async (item) => {
    const currentRanked = allTitles.filter((t) => t.personal_rank !== null && t.personal_rank !== undefined);
    const nextRank = currentRanked.length
      ? Math.max(...currentRanked.map((t) => t.personal_rank)) + 1
      : 1;
    await api.updateTitle(item.id, { personal_rank: nextRank });
    await refreshAll();
  };

  const handleSavePreferences = async (payload) => {
    const updated = await api.updatePreferences(payload);
    setPreferences(updated);
    setViewMode(updated.default_view);
    document.documentElement.style.setProperty('--accent', updated.accent_color);
  };

  const header = TAB_TITLES[activeTab];

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        preferences={preferences}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="btn btn-icon mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <Menu size={18} />
            </button>
            <div className="topbar-title">
              <h2>{header.title}</h2>
              <p>{header.sub}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => setImportOpen(true)}>
              <Download size={15} /> Import AniList
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditingTitle(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} /> Add Title
            </button>
          </div>
        </header>

        <div className="content-wrap">
          {error && (
            <div
              style={{
                background: 'rgba(239,68,68,0.16)',
                color: '#fca5a5',
                padding: '10px 14px',
                borderRadius: 10,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          {activeTab === 'library' && (
            <LibraryView
              titles={titles}
              categories={categories}
              tags={tags}
              filters={filters}
              setFilters={setFilters}
              viewMode={viewMode}
              setViewMode={setViewMode}
              preferences={preferences}
              onIncrement={handleIncrement}
              onToggleFavorite={handleToggleFavorite}
              onEdit={(item) => {
                setEditingTitle(item);
                setModalOpen(true);
              }}
              onDelete={handleDeleteTitle}
            />
          )}

          {activeTab === 'rankings' && (
            <RankingsView
              titles={allTitles}
              onReorder={handleReorderRankings}
              onAssignRank={handleAssignRank}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesView
              categories={categories}
              tags={tags}
              onCreateCategory={async (p) => {
                await api.createCategory(p);
                await refreshAll();
              }}
              onDeleteCategory={async (id) => {
                await api.deleteCategory(id);
                await refreshAll();
              }}
              onCreateTag={async (p) => {
                await api.createTag(p);
                await refreshAll();
              }}
              onDeleteTag={async (id) => {
                await api.deleteTag(id);
                await refreshAll();
              }}
              onFilterByCategory={(categoryId) => {
                setFilters((f) => ({ ...f, category_id: String(categoryId), tag_id: '' }));
                setActiveTab('library');
              }}
              onFilterByTag={(tagId) => {
                setFilters((f) => ({ ...f, tag_id: String(tagId), category_id: '' }));
                setActiveTab('library');
              }}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              history={history}
              titles={allTitles}
              onLogHistory={async (p) => {
                await api.logHistory(p);
                await refreshAll();
              }}
              onDeleteHistory={async (id) => {
                await api.deleteHistory(id);
                await refreshAll();
              }}
            />
          )}

          {activeTab === 'stats' && <StatsView stats={stats} />}

          {activeTab === 'settings' && (
            <SettingsView preferences={preferences} onSave={handleSavePreferences} />
          )}
        </div>
      </main>

      {modalOpen && (
        <TitleModal
          initial={editingTitle}
          categories={categories}
          tags={tags}
          onSave={handleSaveTitle}
          onClose={() => {
            setModalOpen(false);
            setEditingTitle(null);
          }}
        />
      )}

      {importOpen && (
        <AniListImportModal
          onImported={refreshAll}
          onClose={() => setImportOpen(false)}
        />
      )}
    </div>
  );
}
