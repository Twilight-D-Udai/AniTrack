# AniTrack — Personal Anime, Movies & TV Series Management System

AniTrack is a multi-user, full-stack entertainment tracking platform for organizing anime, movies, and TV series in one centralized library, tracking episode/season progress, curating custom categories and tags, ranking favorites, logging watch history, and visualizing viewing statistics.

## Technology Stack

- **Frontend:** React 19, Vite, Lucide Icons
- **Backend:** Node.js, Express.js, REST APIs, JWT Authentication (`crypto.scrypt` + HMAC-SHA256)
- **Database:** PostgreSQL (`pg`) with full relational schema (`schema.sql` & `seed.sql`), plus optional `pg-mem` in-memory PostgreSQL mode for zero-setup local testing
- **Online Media Catalogs (No API Key Required):**
  - **AniList GraphQL API** (`https://graphql.anilist.co`) for anime search auto-fill & public AniList user import
  - **TVMaze API** (`https://api.tvmaze.com`) for TV series search auto-fill
  - **iTunes Search API** for movie search auto-fill

## Features

- **Multi-User Accounts & Demo Mode:** Register private accounts (`POST /api/auth/register`), sign in (`POST /api/auth/login`), or click **Try Instant Demo Account** (`POST /api/auth/demo`). Every user gets an isolated library, categories, tags, rankings, watch history, and preferences.
- **Personal Entertainment Library:** Manage anime, movies, and TV series with Grid & List views and cover posters.
- **Online Auto-Fill & AniList Import:** Search AniList/TVMaze/Movies from the Add Title modal or import an entire public AniList anime list by username.
- **Progress Tracking:** Quick `+1 Ep` progress tracking, season tracking, and automatic completion + watch history logging.
- **Custom Categories & Tags:** Create color-coded lists/categories and tags, assign them to titles, and filter by them.
- **Rating & Ranking System:** 0–10 scoring (0.5 increments) and a personal Top Rankings leaderboard with reordering.
- **Watch History:** Chronological activity timeline with automatic episode/completion logging and manual entries.
- **Statistics Dashboard:** KPI cards, media-type breakdown, status distribution, rating histogram, top genres/tags, and recent activity.
- **User Customization:** Persistent display name, accent color theme, default view, default media filter, compact mode, and spoiler/notes toggle.

## Deploying Online (Single-Service Production)

Express automatically serves the built React app (`client/dist`) when present, so the entire app runs on a single Node.js service connected to PostgreSQL.

### Option A: Deploy to Render (Free Tier Blueprint)
1. Push this repository to GitHub.
2. In Render, click **New → Blueprint** and select your repository (uses `render.yaml` to provision both the Node web service and free PostgreSQL database).

### Option B: Docker
```bash
docker build -t anitrack .
docker run -p 5000:5000 -e DATABASE_URL="postgresql://..." -e USE_IN_MEMORY_DB=false -e JWT_SECRET="your-secret" anitrack
```

## Local Development

```bash
npm run install:all
npm run dev:server
npm run dev:client
```

## Tests & Production Build

```bash
npm test
npm run build
```
