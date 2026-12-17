-- AniTrack Seed Data for Demo User (user_id = 1)

INSERT INTO user_preferences (user_id, display_name, accent_color, default_view, default_media_type, compact_mode, hide_spoilers)
VALUES (1, 'Alex (Demo)', '#6366f1', 'grid', 'all', FALSE, FALSE);

INSERT INTO categories (user_id, name, description, color) VALUES
  (1, 'All-Time Masterpieces', 'Unforgettable stories that set the gold standard', '#f59e0b'),
  (1, 'Weekend Binge', 'Fast-paced shows and movies for a cozy weekend', '#ec4899'),
  (1, 'Comfort Rewatches', 'Titles I can revisit anytime', '#10b981'),
  (1, '2026 Watchlist', 'Top priority titles queued for this year', '#6366f1');

INSERT INTO tags (user_id, name, color) VALUES
  (1, 'Sci-Fi', '#06b6d4'),
  (1, 'Dark Fantasy', '#8b5cf6'),
  (1, 'Psychological', '#ec4899'),
  (1, 'Action', '#ef4444'),
  (1, 'Slice of Life', '#10b981'),
  (1, 'Award Winner', '#f59e0b'),
  (1, 'Subbed', '#6366f1');

INSERT INTO titles (user_id, title, media_type, status, current_episode, total_episodes, current_season, total_seasons, rating, personal_rank, is_favorite, release_year, genre, notes, started_at, completed_at)
VALUES
  (1, 'Frieren: Beyond Journey''s End', 'anime', 'completed', 28, 28, 1, 1, 9.5, 1, TRUE, 2023, 'Fantasy, Adventure, Drama', 'A quiet, deeply moving meditation on time, memory, and companionship.', '2026-01-05 20:00:00', '2026-02-14 22:30:00'),
  (1, 'Steins;Gate', 'anime', 'completed', 24, 24, 1, 1, 9.5, 2, TRUE, 2011, 'Sci-Fi, Thriller', 'Second half payoff is unmatched. El Psy Kongroo.', '2025-11-10 19:00:00', '2025-12-01 23:00:00'),
  (1, 'Attack on Titan', 'anime', 'watching', 72, 94, 4, 4, 9.0, 4, TRUE, 2013, 'Action, Dark Fantasy', 'Rewatching before finishing the final specials.', '2026-09-01 21:00:00', NULL),
  (1, 'Dune: Part Two', 'movie', 'completed', 1, 1, 1, 1, 9.0, 3, TRUE, 2024, 'Sci-Fi, Epic', 'Visuals and sound design on another level.', '2026-03-10 18:30:00', '2026-03-10 21:20:00'),
  (1, 'Spirited Away', 'movie', 'completed', 1, 1, 1, 1, 9.5, 5, TRUE, 2001, 'Animation, Fantasy', 'Timeless Ghibli magic.', '2025-08-15 20:00:00', '2025-08-15 22:05:00'),
  (1, 'Severance', 'tv_series', 'watching', 14, 19, 2, 2, 9.0, 6, TRUE, 2022, 'Sci-Fi, Mystery, Thriller', 'Season 2 tension is unreal.', '2026-10-02 21:00:00', NULL),
  (1, 'Breaking Bad', 'tv_series', 'completed', 62, 62, 5, 5, 9.5, 7, FALSE, 2008, 'Crime, Drama, Thriller', 'Every season escalates cleanly to Ozymandias.', '2025-05-01 20:00:00', '2025-07-12 23:45:00'),
  (1, 'Chainsaw Man', 'anime', 'on_hold', 7, 12, 1, 1, 8.0, NULL, FALSE, 2022, 'Action, Dark Fantasy', 'Great cinematography, pausing until movie drops.', '2026-06-12 22:00:00', NULL),
  (1, 'The Bear', 'tv_series', 'plan_to_watch', 0, 28, 1, 3, NULL, NULL, FALSE, 2022, 'Drama, Comedy', 'Recommended by friends for intense kitchen pacing.', NULL, NULL),
  (1, 'Interstellar', 'movie', 'completed', 1, 1, 1, 1, 9.0, 8, TRUE, 2014, 'Sci-Fi, Drama', 'Hans Zimmer organ score forever.', '2025-12-20 19:30:00', '2025-12-20 22:20:00'),
  (1, 'Vinland Saga', 'anime', 'plan_to_watch', 0, 48, 1, 2, NULL, NULL, FALSE, 2019, 'Action, Historical, Drama', 'Queued for next long-form anime.', NULL, NULL),
  (1, 'Arcane', 'tv_series', 'dropped', 4, 18, 1, 2, 7.5, NULL, FALSE, 2021, 'Animation, Action, Fantasy', 'Stunning art, just wasn''t in the mood for steampunk.', '2026-04-02 20:00:00', NULL);

-- Link titles to categories
INSERT INTO title_categories (title_id, category_id) VALUES
  (1, 1), (1, 3),
  (2, 1), (2, 2),
  (3, 2),
  (4, 1),
  (5, 1), (5, 3),
  (6, 2), (6, 4),
  (7, 1),
  (9, 4),
  (10, 1), (10, 3),
  (11, 4);

-- Link titles to tags
INSERT INTO title_tags (title_id, tag_id) VALUES
  (1, 2), (1, 5), (1, 7),
  (2, 1), (2, 3), (2, 7),
  (3, 2), (3, 4),
  (4, 1), (4, 6),
  (5, 6),
  (6, 1), (6, 3),
  (7, 3), (7, 6),
  (8, 2), (8, 4),
  (10, 1), (10, 6),
  (11, 4);

-- Watch history entries
INSERT INTO watch_history (user_id, title_id, action, episode_number, season_number, notes, watched_at) VALUES
  (1, 1, 'completed', 28, 1, 'Finished the first season — emotional finale.', '2026-02-14 22:30:00'),
  (1, 4, 'completed', 1, 1, 'Watched in 4K HDR.', '2026-03-10 21:20:00'),
  (1, 3, 'watched_episode', 71, 4, 'Marley arc heating up.', '2026-12-12 21:15:00'),
  (1, 3, 'watched_episode', 72, 4, 'Incredible cliffhanger.', '2026-12-14 22:00:00'),
  (1, 6, 'watched_episode', 13, 2, 'Episode 4 twist!', '2026-12-15 21:40:00'),
  (1, 6, 'watched_episode', 14, 2, 'Need the next episode immediately.', '2026-12-16 22:10:00');
