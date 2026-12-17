import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const [titlesRes, tagsRes, historyRes] = await Promise.all([
      query('SELECT * FROM titles WHERE user_id = $1', [userId]),
      query(
        `SELECT tg.id, tg.name, tg.color, COUNT(tt.title_id)::int AS count
         FROM tags tg
         LEFT JOIN title_tags tt ON tt.tag_id = tg.id
         WHERE tg.user_id = $1
         GROUP BY tg.id, tg.name, tg.color
         ORDER BY count DESC, tg.name ASC`,
        [userId]
      ),
      query('SELECT watched_at, action FROM watch_history WHERE user_id = $1 ORDER BY watched_at DESC', [
        userId,
      ]),
    ]);

    const titles = titlesRes.rows;
    const totalTitles = titles.length;
    const completedTitles = titles.filter((t) => t.status === 'completed').length;
    const watchingTitles = titles.filter((t) => t.status === 'watching').length;
    const planToWatchTitles = titles.filter((t) => t.status === 'plan_to_watch').length;
    const onHoldTitles = titles.filter((t) => t.status === 'on_hold').length;
    const droppedTitles = titles.filter((t) => t.status === 'dropped').length;
    const favoritesCount = titles.filter((t) => t.is_favorite).length;

    const totalEpisodesWatched = titles.reduce(
      (sum, t) => sum + (Number(t.current_episode) || 0),
      0
    );

    const rated = titles.filter((t) => t.rating !== null && t.rating !== undefined);
    const averageRating = rated.length
      ? Number((rated.reduce((sum, t) => sum + Number(t.rating), 0) / rated.length).toFixed(2))
      : 0;

    const completionRate = totalTitles ? Math.round((completedTitles / totalTitles) * 100) : 0;

    const byMediaType = {
      anime: { count: 0, completed: 0, episodes: 0, avgRating: 0 },
      movie: { count: 0, completed: 0, episodes: 0, avgRating: 0 },
      tv_series: { count: 0, completed: 0, episodes: 0, avgRating: 0 },
    };

    for (const type of ['anime', 'movie', 'tv_series']) {
      const subset = titles.filter((t) => t.media_type === type);
      const subsetRated = subset.filter((t) => t.rating !== null && t.rating !== undefined);
      byMediaType[type] = {
        count: subset.length,
        completed: subset.filter((t) => t.status === 'completed').length,
        episodes: subset.reduce((s, t) => s + (Number(t.current_episode) || 0), 0),
        avgRating: subsetRated.length
          ? Number(
              (subsetRated.reduce((s, t) => s + Number(t.rating), 0) / subsetRated.length).toFixed(
                1
              )
            )
          : 0,
      };
    }

    const byStatus = [
      { status: 'watching', label: 'Watching', count: watchingTitles },
      { status: 'completed', label: 'Completed', count: completedTitles },
      { status: 'plan_to_watch', label: 'Plan to Watch', count: planToWatchTitles },
      { status: 'on_hold', label: 'On Hold', count: onHoldTitles },
      { status: 'dropped', label: 'Dropped', count: droppedTitles },
    ];

    const ratingBuckets = new Map();
    for (let r = 1; r <= 10; r++) ratingBuckets.set(r, 0);
    for (const t of rated) {
      const bucket = Math.max(1, Math.min(10, Math.round(Number(t.rating))));
      ratingBuckets.set(bucket, (ratingBuckets.get(bucket) || 0) + 1);
    }
    const ratingDistribution = Array.from(ratingBuckets.entries()).map(([rating, count]) => ({
      rating,
      count,
    }));

    const genreCounts = new Map();
    for (const t of titles) {
      if (!t.genre) continue;
      for (const raw of t.genre.split(',')) {
        const g = raw.trim();
        if (g) genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
      }
    }
    const topGenres = Array.from(genreCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const activityByDate = new Map();
    for (const h of historyRes.rows) {
      const d = new Date(h.watched_at).toISOString().slice(0, 10);
      activityByDate.set(d, (activityByDate.get(d) || 0) + 1);
    }
    const recentActivity = Array.from(activityByDate.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    res.json({
      summary: {
        totalTitles,
        completedTitles,
        watchingTitles,
        planToWatchTitles,
        onHoldTitles,
        droppedTitles,
        totalEpisodesWatched,
        averageRating,
        completionRate,
        favoritesCount,
      },
      byMediaType,
      byStatus,
      ratingDistribution,
      topGenres,
      topTags: tagsRes.rows.slice(0, 8),
      recentActivity,
    });
  })
);

export default router;
