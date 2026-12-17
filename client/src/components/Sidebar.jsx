import React from 'react';
import {
  Library,
  Trophy,
  FolderKanban,
  History,
  BarChart3,
  Settings,
  Tv,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'library', label: 'Library', icon: Library },
  { id: 'rankings', label: 'Rankings & Favorites', icon: Trophy },
  { id: 'categories', label: 'Categories & Tags', icon: FolderKanban },
  { id: 'history', label: 'Watch History', icon: History },
  { id: 'stats', label: 'Statistics', icon: BarChart3 },
  { id: 'settings', label: 'Preferences', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  preferences,
  user,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-icon">
          <Tv size={20} />
        </div>
        <div className="brand-text">
          <h1>AniTrack</h1>
          <span>Personal Media Vault</span>
        </div>
      </div>

      <nav className="nav-list">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: '#f3f4f6', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {preferences?.display_name || user?.username || 'Collector'}
          </div>
          <div style={{ fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email || 'Anime • Movies • TV'}
          </div>
        </div>
        <button className="btn btn-sm btn-icon" onClick={onLogout} title="Sign Out">
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  );
}
