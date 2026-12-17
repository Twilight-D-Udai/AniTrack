import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { media_type, action, limit = 100 } = req.query;
    const params = [req.user.id];
    const conditions = ['h.user_id = $1'];

    if (media_type && media_type !== 'all') {
      params.push(media_type);
      conditions.push(`t.media_type = $${params.length}`);
    }

    if (action && action !== 'all') {
      params.push(action);
      conditions.push(`h.action = $${params.length}`);
    }

    params.push(Math.min(Number(limit) || 100, 500));
    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const { rows } = await query(
      `SELECT h.*, t.title AS title_name, t.media_type, t.poster_url
       FROM watch_history h
       JOIN titles t ON t.id = h.title_id
       ${whereClause}
       ORDER BY h.watched_at DESC, h.id DESC
       LIMIT $${params.length}`,
      params
    );
    res.json(rows);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const {
      title_id,
      action = 'watched_episode',
      episode_number = null,
      season_number = null,
      notes = '',
      watched_at,
    } = req.body;

    if (!title_id) {
      return res.status(400).json({ error: 'title_id is required' });
    }

    const titleCheck = await query(
      'SELECT id, title, media_type FROM titles WHERE id = $1 AND user_id = $2',
      [Number(title_id), req.user.id]
    );
    if (!titleCheck.rows.length) {
      return res.status(404).json({ error: 'Title not found' });
    }

    const { rows } = await query(
      `INSERT INTO watch_history (user_id, title_id, action, episode_number, season_number, notes, watched_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.user.id,
        Number(title_id),
        action,
        episode_number !== null && episode_number !== '' ? Number(episode_number) : null,
        season_number !== null && season_number !== '' ? Number(season_number) : null,
        notes,
        watched_at ? new Date(watched_at) : new Date(),
      ]
    );

    res.status(201).json({
      ...rows[0],
      title_name: titleCheck.rows[0].title,
      media_type: titleCheck.rows[0].media_type,
    });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rowCount } = await query('DELETE FROM watch_history WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!rowCount) {
      return res.status(404).json({ error: 'History entry not found' });
    }
    res.status(204).send();
  })
);

export default router;
