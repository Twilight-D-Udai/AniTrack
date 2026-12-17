-- AniTrack Multi-User PostgreSQL Schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS titles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('anime', 'movie', 'tv_series')),
  status VARCHAR(20) NOT NULL DEFAULT 'plan_to_watch' CHECK (status IN ('watching', 'completed', 'plan_to_watch', 'on_hold', 'dropped')),
  current_episode INTEGER NOT NULL DEFAULT 0 CHECK (current_episode >= 0),
  total_episodes INTEGER CHECK (total_episodes IS NULL OR total_episodes >= 0),
  current_season INTEGER NOT NULL DEFAULT 1 CHECK (current_season >= 1),
  total_seasons INTEGER CHECK (total_seasons IS NULL OR total_seasons >= 1),
  rating NUMERIC(3, 1) CHECK (rating IS NULL OR (rating >= 0 AND rating <= 10)),
  personal_rank INTEGER CHECK (personal_rank IS NULL OR personal_rank >= 1),
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  release_year INTEGER,
  genre VARCHAR(255) DEFAULT '',
  poster_url TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT DEFAULT '',
  color VARCHAR(30) DEFAULT '#6366f1',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS title_categories (
  title_id INTEGER NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (title_id, category_id)
);

CREATE TABLE IF NOT EXISTS tags (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(60) NOT NULL,
  color VARCHAR(30) DEFAULT '#8b5cf6',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS title_tags (
  title_id INTEGER NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (title_id, tag_id)
);

CREATE TABLE IF NOT EXISTS watch_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title_id INTEGER NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  action VARCHAR(40) NOT NULL DEFAULT 'watched_episode',
  episode_number INTEGER,
  season_number INTEGER,
  notes TEXT DEFAULT '',
  watched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(100) NOT NULL DEFAULT 'Collector',
  accent_color VARCHAR(30) NOT NULL DEFAULT '#6366f1',
  default_view VARCHAR(20) NOT NULL DEFAULT 'grid',
  default_media_type VARCHAR(20) NOT NULL DEFAULT 'all',
  compact_mode BOOLEAN NOT NULL DEFAULT FALSE,
  hide_spoilers BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_titles_user_id ON titles(user_id);
CREATE INDEX IF NOT EXISTS idx_titles_media_type ON titles(media_type);
CREATE INDEX IF NOT EXISTS idx_titles_status ON titles(status);
CREATE INDEX IF NOT EXISTS idx_titles_rank ON titles(personal_rank);
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_tags_user_id ON tags(user_id);
CREATE INDEX IF NOT EXISTS idx_watch_history_user_id ON watch_history(user_id);
CREATE INDEX IF NOT EXISTS idx_watch_history_title_id ON watch_history(title_id);
CREATE INDEX IF NOT EXISTS idx_watch_history_watched_at ON watch_history(watched_at);
