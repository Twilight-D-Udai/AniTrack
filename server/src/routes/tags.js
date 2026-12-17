import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT t.id, t.name, t.color, t.created_at, COUNT(tt.title_id)::int AS title_count
       FROM tags t
       LEFT JOIN title_tags tt ON tt.tag_id = t.id
       WHERE t.user_id = $1
       GROUP BY t.id, t.name, t.color, t.created_at
       ORDER BY t.name ASC`,
      [req.user.id]
    );
    res.json(rows);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, color = '#8b5cf6' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Tag name is required' });
    }
    const { rows } = await query(
      'INSERT INTO tags (user_id, name, color) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, name.trim(), color]
    );
    res.status(201).json({ ...rows[0], title_count: 0 });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { name, color } = req.body;
    const existing = await query('SELECT * FROM tags WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!existing.rows.length) {
      return res.status(404).json({ error: 'Tag not found' });
    }
    const row = existing.rows[0];
    const { rows } = await query(
      'UPDATE tags SET name = $1, color = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
      [
        name !== undefined ? name.trim() : row.name,
        color !== undefined ? color : row.color,
        id,
        req.user.id,
      ]
    );
    res.json(rows[0]);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { rowCount } = await query('DELETE FROM tags WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!rowCount) {
      return res.status(404).json({ error: 'Tag not found' });
    }
    res.status(204).send();
  })
);

export default router;
