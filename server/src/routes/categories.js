import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT c.id, c.name, c.description, c.color, c.created_at, COUNT(tc.title_id)::int AS title_count
       FROM categories c
       LEFT JOIN title_categories tc ON tc.category_id = c.id
       WHERE c.user_id = $1
       GROUP BY c.id, c.name, c.description, c.color, c.created_at
       ORDER BY c.name ASC`,
      [req.user.id]
    );
    res.json(rows);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, description = '', color = '#6366f1' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required' });
    }
    const { rows } = await query(
      `INSERT INTO categories (user_id, name, description, color)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, name.trim(), description, color]
    );
    res.status(201).json({ ...rows[0], title_count: 0 });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { name, description, color } = req.body;
    const existing = await query('SELECT * FROM categories WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!existing.rows.length) {
      return res.status(404).json({ error: 'Category not found' });
    }
    const row = existing.rows[0];
    const { rows } = await query(
      `UPDATE categories SET name = $1, description = $2, color = $3
       WHERE id = $4 AND user_id = $5 RETURNING *`,
      [
        name !== undefined ? name.trim() : row.name,
        description !== undefined ? description : row.description,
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
    const { rowCount } = await query('DELETE FROM categories WHERE id = $1 AND user_id = $2', [
      id,
      req.user.id,
    ]);
    if (!rowCount) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.status(204).send();
  })
);

export default router;
