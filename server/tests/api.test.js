import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { resetInMemoryDatabase } from '../src/db/index.js';

const app = createApp();

async function getDemoToken() {
  const res = await request(app).post('/api/auth/demo');
  assert.equal(res.status, 200);
  return res.body.token;
}

test.beforeEach(async () => {
  process.env.USE_IN_MEMORY_DB = 'true';
  await resetInMemoryDatabase();
});

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('Protected routes require authentication and support register/login/isolation', async () => {
  const unauth = await request(app).get('/api/titles');
  assert.equal(unauth.status, 401);

  const reg = await request(app).post('/api/auth/register').send({
    username: 'sakura',
    email: 'sakura@example.com',
    password: 'password123',
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.body.token);
  assert.equal(reg.body.user.username, 'sakura');

  // New user starts with empty library (isolated from demo user)
  const sakuraTitles = await request(app)
    .get('/api/titles')
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.equal(sakuraTitles.status, 200);
  assert.equal(sakuraTitles.body.length, 0);

  // Login works
  const login = await request(app).post('/api/auth/login').send({
    identifier: 'sakura',
    password: 'password123',
  });
  assert.equal(login.status, 200);
  assert.ok(login.body.token);
});

test('GET /api/titles lists demo seeded titles and supports search & filtering', async () => {
  const token = await getDemoToken();

  const all = await request(app)
    .get('/api/titles')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(all.status, 200);
  assert.ok(all.body.length >= 12);

  const animeOnly = await request(app)
    .get('/api/titles?media_type=anime')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(animeOnly.status, 200);
  assert.ok(animeOnly.body.every((t) => t.media_type === 'anime'));

  const search = await request(app)
    .get('/api/titles?search=Frieren')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(search.status, 200);
  assert.equal(search.body.length, 1);
  assert.equal(search.body[0].title, "Frieren: Beyond Journey's End");
  assert.ok(Array.isArray(search.body[0].categories));
  assert.ok(Array.isArray(search.body[0].tags));
});

test('POST, PUT, PATCH progress, and DELETE /api/titles lifecycle', async () => {
  const token = await getDemoToken();

  const created = await request(app)
    .post('/api/titles')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Mob Psycho 100',
      media_type: 'anime',
      status: 'watching',
      current_episode: 11,
      total_episodes: 12,
      rating: 9.0,
      is_favorite: true,
      genre: 'Action, Comedy',
      category_ids: [1],
      tag_ids: [4],
    });

  assert.equal(created.status, 201);
  const id = created.body.id;
  assert.equal(created.body.categories.length, 1);
  assert.equal(created.body.tags.length, 1);

  const progressed = await request(app)
    .patch(`/api/titles/${id}/progress`)
    .set('Authorization', `Bearer ${token}`)
    .send({ delta: 1 });
  assert.equal(progressed.status, 200);
  assert.equal(progressed.body.current_episode, 12);
  assert.equal(progressed.body.status, 'completed');

  const updated = await request(app)
    .put(`/api/titles/${id}`)
    .set('Authorization', `Bearer ${token}`)
    .send({ rating: 9.5, notes: '100% masterpiece' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.rating, 9.5);

  const deleted = await request(app)
    .delete(`/api/titles/${id}`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(deleted.status, 204);

  const notFound = await request(app)
    .get(`/api/titles/${id}`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(notFound.status, 404);
});

test('PUT /api/titles/rankings/reorder updates personal ranks', async () => {
  const token = await getDemoToken();
  const res = await request(app)
    .put('/api/titles/rankings/reorder')
    .set('Authorization', `Bearer ${token}`)
    .send({ orderedIds: [2, 1, 4] });
  assert.equal(res.status, 200);
  assert.equal(res.body[0].id, 2);
  assert.equal(res.body[0].personal_rank, 1);
  assert.equal(res.body[1].id, 1);
  assert.equal(res.body[1].personal_rank, 2);
});

test('Categories and Tags CRUD', async () => {
  const token = await getDemoToken();

  const cat = await request(app)
    .post('/api/categories')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Weekend Sci-Fi', color: '#06b6d4' });
  assert.equal(cat.status, 201);

  const cats = await request(app)
    .get('/api/categories')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(cats.status, 200);
  assert.ok(cats.body.some((c) => c.name === 'Weekend Sci-Fi'));

  const tag = await request(app)
    .post('/api/tags')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Cyberpunk', color: '#ec4899' });
  assert.equal(tag.status, 201);

  const delTag = await request(app)
    .delete(`/api/tags/${tag.body.id}`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(delTag.status, 204);
});

test('Watch history, Stats, and Preferences endpoints', async () => {
  const token = await getDemoToken();

  const hist = await request(app)
    .get('/api/history')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(hist.status, 200);
  assert.ok(hist.body.length >= 1);

  const stats = await request(app)
    .get('/api/stats')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(stats.status, 200);
  assert.ok(stats.body.summary.totalTitles >= 12);
  assert.ok(stats.body.byMediaType.anime.count >= 1);
  assert.equal(stats.body.ratingDistribution.length, 10);

  const prefs = await request(app)
    .put('/api/preferences')
    .set('Authorization', `Bearer ${token}`)
    .send({ display_name: 'Senpai', accent_color: '#ec4899', compact_mode: true });
  assert.equal(prefs.status, 200);
  assert.equal(prefs.body.display_name, 'Senpai');
  assert.equal(prefs.body.compact_mode, true);
});
