import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const VALID_MEDIA_TYPES = new Set(['anime', 'movie', 'tv_series']);
const VALID_STATUSES = new Set(['watching', 'completed', 'plan_to_watch', 'on_hold', 'dropped']);

async function attachRelations(titles) {
  if (!titles.length) return [];
  const ids = titles.map((t) => Number(t.id));
  const placeholders = ids.map((_, idx) => `$${idx + 1}`).join(', ');

  const [catRes, tagRes] = await Promise.all([
    query(
      `SELECT tc.title_id, c.id, c.name, c.color
       FROM title_categories tc
       JOIN categories c ON c.id = tc.category_id
       WHERE tc.title_id IN (${placeholders})
       ORDER BY c.name ASC`,
      ids
    ),
    query(
      `SELECT tt.title_id, t.id, t.name, t.color
       FROM title_tags tt
       JOIN tags t ON t.id = tt.tag_id
       WHERE tt.title_id IN (${placeholders})
       ORDER BY t.name ASC`,
      ids
    ),
  ]);

  const catMap = new Map();
  for (const row of catRes.rows) {
    if (!catMap.has(row.title_id)) catMap.set(row.title_id, []);
    catMap.get(row.title_id).push({ id: row.id, name: row.name, color: row.color });
  }

  const tagMap = new Map();
  for (const row of tagRes.rows) {
    if (!tagMap.has(row.title_id)) tagMap.set(row.title_id, []);
    tagMap.get(row.title_id).push({ id: row.id, name: row.name, color: row.color });
  }

  return titles.map((t) => ({
    ...t,
    rating: t.rating !== null && t.rating !== undefined ? Number(t.rating) : null,
    categories: catMap.get(t.id) || [],
    tags: tagMap.get(t.id) || [],
  }));
}

async function syncTitleRelations(userId, titleId, categoryIds, tagIds) {
  if (Array.isArray(categoryIds)) {
    await query('DELETE FROM title_categories WHERE title_id = $1', [titleId]);
    for (const cid of categoryIds) {
      const catCheck = await query('SELECT id FROM categories WHERE id = $1 AND user_id = $2', [
        Number(cid),
        userId,
      ]);
      if (catCheck.rows.length) {
        await query(
          'INSERT INTO title_categories (title_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [titleId, Number(cid)]
        );
      }
    }
  }
  if (Array.isArray(tagIds)) {
    await query('DELETE FROM title_tags WHERE title_id = $1', [titleId]);
    for (const tid of tagIds) {
      const tagCheck = await query('SELECT id FROM tags WHERE id = $1 AND user_id = $2', [
        Number(tid),
        userId,
      ]);
      if (tagCheck.rows.length) {
        await query(
          'INSERT INTO title_tags (title_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [titleId, Number(tid)]
        );
      }
    }
  }
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      search,
      media_type,
      status,
      category_id,
      tag_id,
      favorite,
      min_rating,
      sort = 'updated_at',
      order = 'desc',
    } = req.query;

    const params = [req.user.id];
    const conditions = [`t.user_id = $1`];

    if (media_type && media_type !== 'all') {
      params.push(media_type);
      conditions.push(`t.media_type = $${params.length}`);
    }

    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`t.status = $${params.length}`);
    }

    if (favorite === 'true') {
      conditions.push('t.is_favorite = TRUE');
    }

    if (min_rating !== undefined && min_rating !== '') {
      params.push(Number(min_rating));
      conditions.push(`t.rating >= $${params.length}`);
    }

    if (category_id) {
      params.push(Number(category_id));
      conditions.push(
        `EXISTS (SELECT 1 FROM title_categories tc WHERE tc.title_id = t.id AND tc.category_id = $${params.length})`
      );
    }

    if (tag_id) {
      params.push(Number(tag_id));
      conditions.push(
        `EXISTS (SELECT 1 FROM title_tags tt WHERE tt.title_id = t.id AND tt.tag_id = $${params.length})`
      );
    }

    if (search && search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      const idx = params.length;
      conditions.push(
        `(LOWER(t.title) LIKE $${idx} OR LOWER(COALESCE(t.genre, '')) LIKE $${idx} OR LOWER(COALESCE(t.notes, '')) LIKE $${idx})`
      );
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const { rows } = await query(`SELECT t.* FROM titles t ${whereClause}`, params);
    const enriched = await attachRelations(rows);

    const dir = order === 'asc' ? 1 : -1;
    enriched.sort((a, b) => {
      switch (sort) {
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        case 'rating': {
          const ra = a.rating ?? -1;
          const rb = b.rating ?? -1;
          return (ra - rb) * dir;
        }
        case 'personal_rank': {
          const ra = a.personal_rank ?? 999999;
          const rb = b.personal_rank ?? 999999;
          return (ra - rb) * (order === 'desc' ? -1 : 1);
        }
        case 'release_year': {
          const ya = a.release_year ?? 0;
          const yb = b.release_year ?? 0;
          return (ya - yb) * dir;
        }
        case 'progress': {
          const pa = a.total_episodes ? a.current_episode / a.total_episodes : 0;
          const pb = b.total_episodes ? b.current_episode / b.total_episodes : 0;
          return (pa - pb) * dir;
        }
        case 'updated_at':
        default:
          return (new Date(a.updated_at) - new Date(b.updated_at)) * dir;
      }
    });

    res.json(enriched);
  })
);

router.put(
  '/rankings/reorder',
  asyncHandler(async (req, res) => {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds array is required' });
    }

    for (let i = 0; i < orderedIds.length; i++) {
      await query(
        'UPDATE titles SET personal_rank = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3',
        [i + 1, Number(orderedIds[i]), req.user.id]
      );
    }

    const { rows } = await query(
      'SELECT * FROM titles WHERE user_id = $1 AND personal_rank IS NOT NULL ORDER BY personal_rank ASC',
      [req.user.id]
    );
    res.json(await attachRelations(rows));
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rows } = await query('SELECT * FROM titles WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!rows.length) {
      return res.status(404).json({ error: 'Title not found' });
    }
    const [enriched] = await attachRelations(rows);
    const historyRes = await query(
      'SELECT * FROM watch_history WHERE title_id = $1 AND user_id = $2 ORDER BY watched_at DESC',
      [id, req.user.id]
    );
    res.json({ ...enriched, history: historyRes.rows });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const {
      title,
      media_type = 'anime',
      status = 'plan_to_watch',
      current_episode = 0,
      total_episodes = null,
      current_season = 1,
      total_seasons = 1,
      rating = null,
      personal_rank = null,
      is_favorite = false,
      release_year = null,
      genre = '',
      poster_url = '',
      notes = '',
      category_ids = [],
      tag_ids = [],
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (!VALID_MEDIA_TYPES.has(media_type)) {
      return res.status(400).json({ error: 'Invalid media_type' });
    }
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const now = new Date();
    const startedAt = status === 'watching' || status === 'completed' ? now : null;
    const completedAt = status === 'completed' ? now : null;

    const { rows } = await query(
      `INSERT INTO titles (
        user_id, title, media_type, status, current_episode, total_episodes,
        current_season, total_seasons, rating, personal_rank, is_favorite,
        release_year, genre, poster_url, notes, started_at, completed_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [
        req.user.id,
        title.trim(),
        media_type,
        status,
        Number(current_episode) || 0,
        total_episodes !== null && total_episodes !== '' ? Number(total_episodes) : null,
        Number(current_season) || 1,
        total_seasons !== null && total_seasons !== '' ? Number(total_seasons) : null,
        rating !== null && rating !== '' ? Number(rating) : null,
        personal_rank !== null && personal_rank !== '' ? Number(personal_rank) : null,
        Boolean(is_favorite),
        release_year !== null && release_year !== '' ? Number(release_year) : null,
        genre,
        poster_url,
        notes,
        startedAt,
        completedAt,
      ]
    );

    const created = rows[0];
    await syncTitleRelations(req.user.id, created.id, category_ids, tag_ids);

    if (status === 'completed' || status === 'watching') {
      await query(
        `INSERT INTO watch_history (user_id, title_id, action, episode_number, season_number, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          req.user.id,
          created.id,
          status === 'completed' ? 'completed' : 'started',
          created.current_episode,
          created.current_season,
          status === 'completed' ? 'Marked as completed' : 'Started watching',
        ]
      );
    }

    const [enriched] = await attachRelations([created]);
    res.status(201).json(enriched);
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existingRes = await query('SELECT * FROM titles WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!existingRes.rows.length) {
      return res.status(404).json({ error: 'Title not found' });
    }
    const existing = existingRes.rows[0];

    const {
      title = existing.title,
      media_type = existing.media_type,
      status = existing.status,
      current_episode = existing.current_episode,
      total_episodes = existing.total_episodes,
      current_season = existing.current_season,
      total_seasons = existing.total_seasons,
      rating = existing.rating,
      personal_rank = existing.personal_rank,
      is_favorite = existing.is_favorite,
      release_year = existing.release_year,
      genre = existing.genre,
      poster_url = existing.poster_url,
      notes = existing.notes,
      category_ids,
      tag_ids,
    } = req.body;

    if (!VALID_MEDIA_TYPES.has(media_type)) {
      return res.status(400).json({ error: 'Invalid media_type' });
    }
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const now = new Date();
    const startedAt =
      existing.started_at || (status === 'watching' || status === 'completed' ? now : null);
    const completedAt =
      status === 'completed' ? existing.completed_at || now : null;

    const { rows } = await query(
      `UPDATE titles SET
        title = $1,
        media_type = $2,
        status = $3,
        current_episode = $4,
        total_episodes = $5,
        current_season = $6,
        total_seasons = $7,
        rating = $8,
        personal_rank = $9,
        is_favorite = $10,
        release_year = $11,
        genre = $12,
        poster_url = $13,
        notes = $14,
        started_at = $15,
        completed_at = $16,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $17 AND user_id = $18
      RETURNING *`,
      [
        title.trim(),
        media_type,
        status,
        Number(current_episode) || 0,
        total_episodes !== null && total_episodes !== '' ? Number(total_episodes) : null,
        Number(current_season) || 1,
        total_seasons !== null && total_seasons !== '' ? Number(total_seasons) : null,
        rating !== null && rating !== '' ? Number(rating) : null,
        personal_rank !== null && personal_rank !== '' ? Number(personal_rank) : null,
        Boolean(is_favorite),
        release_year !== null && release_year !== '' ? Number(release_year) : null,
        genre ?? '',
        poster_url ?? '',
        notes ?? '',
        startedAt,
        completedAt,
        id,
        req.user.id,
      ]
    );

    await syncTitleRelations(req.user.id, id, category_ids, tag_ids);

    if (existing.status !== 'completed' && status === 'completed') {
      await query(
        `INSERT INTO watch_history (user_id, title_id, action, episode_number, season_number, notes)
         VALUES ($1, $2, 'completed', $3, $4, 'Marked as completed')`,
        [req.user.id, id, rows[0].current_episode, rows[0].current_season]
      );
    }

    const [enriched] = await attachRelations(rows);
    res.json(enriched);
  })
);

router.patch(
  '/:id/progress',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existingRes = await query('SELECT * FROM titles WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!existingRes.rows.length) {
      return res.status(404).json({ error: 'Title not found' });
    }
    const existing = existingRes.rows[0];

    const delta = req.body.delta !== undefined ? Number(req.body.delta) : 1;
    let nextEpisode =
      req.body.current_episode !== undefined
        ? Number(req.body.current_episode)
        : existing.current_episode + delta;

    if (nextEpisode < 0) nextEpisode = 0;
    if (existing.total_episodes !== null && nextEpisode > existing.total_episodes) {
      nextEpisode = existing.total_episodes;
    }

    const nextSeason =
      req.body.current_season !== undefined
        ? Number(req.body.current_season)
        : existing.current_season;

    let nextStatus = existing.status;
    let completedAt = existing.completed_at;
    const startedAt = existing.started_at || new Date();

    if (existing.total_episodes !== null && nextEpisode >= existing.total_episodes) {
      nextStatus = 'completed';
      completedAt = completedAt || new Date();
    } else if (existing.status === 'plan_to_watch' && nextEpisode > 0) {
      nextStatus = 'watching';
    }

    const { rows } = await query(
      `UPDATE titles SET
        current_episode = $1,
        current_season = $2,
        status = $3,
        started_at = $4,
        completed_at = $5,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6 AND user_id = $7
      RETURNING *`,
      [nextEpisode, nextSeason, nextStatus, startedAt, completedAt, id, req.user.id]
    );

    if (nextEpisode > existing.current_episode) {
      const action = nextStatus === 'completed' ? 'completed' : 'watched_episode';
      await query(
        `INSERT INTO watch_history (user_id, title_id, action, episode_number, season_number, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          req.user.id,
          id,
          action,
          nextEpisode,
          nextSeason,
          req.body.notes ||
            (action === 'completed'
              ? `Completed at episode ${nextEpisode}`
              : `Watched episode ${nextEpisode}`),
        ]
      );
    }

    const [enriched] = await attachRelations(rows);
    res.json(enriched);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rowCount } = await query('DELETE FROM titles WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!rowCount) {
      return res.status(404).json({ error: 'Title not found' });
    }
    res.status(204).send();
  })
);

export default router;
