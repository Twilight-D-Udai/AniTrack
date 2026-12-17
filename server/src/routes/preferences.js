import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await query('SELECT * FROM user_preferences WHERE user_id = $1', [
      req.user.id,
    ]);
    if (!rows.length) {
      const inserted = await query(
        `INSERT INTO user_preferences (user_id, display_name, accent_color, default_view, default_media_type, compact_mode, hide_spoilers)
         VALUES ($1, $2, '#6366f1', 'grid', 'all', FALSE, FALSE)
         RETURNING *`,
        [req.user.id, req.user.username || 'Collector']
      );
      return res.json(inserted.rows[0]);
    }
    res.json(rows[0]);
  })
);

router.put(
  '/',
  asyncHandler(async (req, res) => {
    const existing = await query('SELECT * FROM user_preferences WHERE user_id = $1', [
      req.user.id,
    ]);
    const cur = existing.rows[0] || {
      display_name: req.user.username || 'Collector',
      accent_color: '#6366f1',
      default_view: 'grid',
      default_media_type: 'all',
      compact_mode: false,
      hide_spoilers: false,
    };

    const {
      display_name = cur.display_name,
      accent_color = cur.accent_color,
      default_view = cur.default_view,
      default_media_type = cur.default_media_type,
      compact_mode = cur.compact_mode,
      hide_spoilers = cur.hide_spoilers,
    } = req.body;

    if (!existing.rows.length) {
      const { rows } = await query(
        `INSERT INTO user_preferences (user_id, display_name, accent_color, default_view, default_media_type, compact_mode, hide_spoilers)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          req.user.id,
          display_name,
          accent_color,
          default_view,
          default_media_type,
          Boolean(compact_mode),
          Boolean(hide_spoilers),
        ]
      );
      return res.json(rows[0]);
    }

    const { rows } = await query(
      `UPDATE user_preferences SET
        display_name = $1,
        accent_color = $2,
        default_view = $3,
        default_media_type = $4,
        compact_mode = $5,
        hide_spoilers = $6,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $7
      RETURNING *`,
      [
        display_name,
        accent_color,
        default_view,
        default_media_type,
        Boolean(compact_mode),
        Boolean(hide_spoilers),
        req.user.id,
      ]
    );
    res.json(rows[0]);
  })
);

export default router;
