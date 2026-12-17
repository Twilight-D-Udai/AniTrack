import { Router } from 'express';
import { query } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const ANILIST_ENDPOINT = 'https://graphql.anilist.co';

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function mapAniListStatus(status) {
  switch (status) {
    case 'CURRENT':
    case 'REPEATING':
      return 'watching';
    case 'COMPLETED':
      return 'completed';
    case 'PAUSED':
      return 'on_hold';
    case 'DROPPED':
      return 'dropped';
    case 'PLANNING':
    default:
      return 'plan_to_watch';
  }
}

async function searchAniList(q) {
  const gql = `
    query ($search: String) {
      Page(page: 1, perPage: 8) {
        media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
          id
          title { english romaji }
          episodes
          seasonYear
          genres
          averageScore
          description(asHtml: false)
          coverImage { large medium }
        }
      }
    }
  `;

  const response = await fetch(ANILIST_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query: gql, variables: { search: q } }),
  });

  if (!response.ok) {
    throw new Error(`AniList search failed (${response.status})`);
  }

  const json = await response.json();
  const list = json?.data?.Page?.media || [];
  return list.map((m) => ({
    external_id: `anilist:${m.id}`,
    title: m.title?.english || m.title?.romaji || 'Untitled',
    media_type: 'anime',
    total_episodes: m.episodes || null,
    total_seasons: 1,
    release_year: m.seasonYear || null,
    genre: (m.genres || []).slice(0, 4).join(', '),
    poster_url: m.coverImage?.large || m.coverImage?.medium || '',
    notes: stripHtml(m.description).slice(0, 260),
    community_score: m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : null,
    source: 'AniList',
  }));
}

async function searchTVMaze(q) {
  const response = await fetch(
    `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`
  );
  if (!response.ok) {
    throw new Error(`TVMaze search failed (${response.status})`);
  }
  const list = await response.json();
  return (list || []).slice(0, 8).map(({ show }) => ({
    external_id: `tvmaze:${show.id}`,
    title: show.name,
    media_type: 'tv_series',
    total_episodes: null,
    total_seasons: null,
    release_year: show.premiered ? Number(show.premiered.slice(0, 4)) : null,
    genre: (show.genres || []).slice(0, 4).join(', '),
    poster_url: show.image?.medium || show.image?.original || '',
    notes: stripHtml(show.summary).slice(0, 260),
    community_score: show.rating?.average || null,
    source: 'TVMaze',
  }));
}

async function searchITunesMovies(q) {
  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=movie&limit=8`
  );
  if (!response.ok) {
    throw new Error(`Movie search failed (${response.status})`);
  }
  const json = await response.json();
  return (json.results || []).map((m) => ({
    external_id: `itunes:${m.trackId}`,
    title: m.trackName,
    media_type: 'movie',
    total_episodes: 1,
    total_seasons: 1,
    release_year: m.releaseDate ? Number(m.releaseDate.slice(0, 4)) : null,
    genre: m.primaryGenreName || '',
    poster_url: m.artworkUrl100 ? m.artworkUrl100.replace('100x100bb', '600x600bb') : '',
    notes: (m.longDescription || m.shortDescription || '').slice(0, 260),
    community_score: null,
    source: 'iTunes Movies',
  }));
}

router.get(
  '/search',
  asyncHandler(async (req, res) => {
    const q = (req.query.q || '').trim();
    const type = req.query.type || 'anime';
    if (!q) {
      return res.json([]);
    }

    if (type === 'anime') {
      return res.json(await searchAniList(q));
    }
    if (type === 'tv_series') {
      return res.json(await searchTVMaze(q));
    }
    if (type === 'movie') {
      return res.json(await searchITunesMovies(q));
    }
    return res.status(400).json({ error: 'Invalid media type for external search' });
  })
);

router.post(
  '/anilist-import',
  asyncHandler(async (req, res) => {
    const username = (req.body.username || '').trim();
    if (!username) {
      return res.status(400).json({ error: 'AniList username is required' });
    }

    const gql = `
      query ($userName: String) {
        MediaListCollection(userName: $userName, type: ANIME) {
          lists {
            name
            entries {
              status
              score(format: POINT_10_DECIMAL)
              progress
              notes
              media {
                id
                title { english romaji }
                episodes
                seasonYear
                genres
                coverImage { large medium }
              }
            }
          }
        }
      }
    `;

    const response = await fetch(ANILIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: gql, variables: { userName: username } }),
    });

    const json = await response.json();
    if (!response.ok || json.errors) {
      const msg = json?.errors?.[0]?.message || 'Could not fetch AniList user list';
      return res.status(404).json({ error: msg });
    }

    const lists = json?.data?.MediaListCollection?.lists || [];
    let imported = 0;
    let skipped = 0;

    for (const list of lists) {
      for (const entry of list.entries || []) {
        const media = entry.media;
        if (!media) continue;
        const titleName = media.title?.english || media.title?.romaji;
        if (!titleName) continue;

        const existing = await query(
          'SELECT id FROM titles WHERE user_id = $1 AND LOWER(title) = $2 AND media_type = $3',
          [req.user.id, titleName.toLowerCase(), 'anime']
        );

        if (existing.rows.length) {
          skipped++;
          continue;
        }

        const mappedStatus = mapAniListStatus(entry.status);
        const rating = entry.score && entry.score > 0 ? Math.min(10, Number(entry.score)) : null;

        await query(
          `INSERT INTO titles (
            user_id, title, media_type, status, current_episode, total_episodes,
            current_season, total_seasons, rating, release_year, genre, poster_url, notes,
            started_at, completed_at
          ) VALUES ($1,$2,'anime',$3,$4,$5,1,1,$6,$7,$8,$9,$10,$11,$12)`,
          [
            req.user.id,
            titleName,
            mappedStatus,
            Number(entry.progress) || 0,
            media.episodes || null,
            rating,
            media.seasonYear || null,
            (media.genres || []).slice(0, 4).join(', '),
            media.coverImage?.large || media.coverImage?.medium || '',
            entry.notes || '',
            mappedStatus === 'watching' || mappedStatus === 'completed' ? new Date() : null,
            mappedStatus === 'completed' ? new Date() : null,
          ]
        );
        imported++;
      }
    }

    res.json({ imported, skipped, username });
  })
);

export default router;
