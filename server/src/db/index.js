import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import { newDb } from 'pg-mem';
import dotenv from 'dotenv';
import { hashPassword } from '../utils/auth.js';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let poolInstance = null;
let usingInMemory = false;

export function createPool() {
  const useMemory =
    process.env.USE_IN_MEMORY_DB === 'true' ||
    process.env.NODE_ENV === 'test' ||
    !process.env.DATABASE_URL;

  if (useMemory) {
    usingInMemory = true;
    const mem = newDb({ autoCreateForeignKeyIndices: true });
    const { Pool } = mem.adapters.createPg();
    poolInstance = new Pool();
    return poolInstance;
  }

  usingInMemory = false;
  const dbUrl = process.env.DATABASE_URL || '';
  const useSsl =
    process.env.PGSSL === 'true' ||
    dbUrl.includes('sslmode=require') ||
    (process.env.NODE_ENV === 'production' && process.env.PGSSL !== 'false');

  poolInstance = new pg.Pool({
    connectionString: dbUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  });
  return poolInstance;
}

export function getPool() {
  if (!poolInstance) {
    createPool();
  }
  return poolInstance;
}

export function isUsingInMemoryDb() {
  return usingInMemory;
}

export async function query(text, params = []) {
  const pool = getPool();
  return pool.query(text, params);
}

export async function seedUserDefaults(userId, displayName) {
  await query(
    `INSERT INTO user_preferences (user_id, display_name, accent_color, default_view, default_media_type, compact_mode, hide_spoilers)
     VALUES ($1, $2, '#6366f1', 'grid', 'all', FALSE, FALSE)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId, displayName]
  );

  await query(
    `INSERT INTO categories (user_id, name, description, color) VALUES
      ($1, 'Favorites', 'All-time favorite titles', '#f59e0b'),
      ($1, 'Watchlist', 'Queued to watch next', '#6366f1')
     ON CONFLICT DO NOTHING`,
    [userId]
  );

  await query(
    `INSERT INTO tags (user_id, name, color) VALUES
      ($1, 'Sci-Fi', '#06b6d4'),
      ($1, 'Action', '#ef4444'),
      ($1, 'Drama', '#8b5cf6')
     ON CONFLICT DO NOTHING`,
    [userId]
  );
}

export async function initDatabase({ seedIfEmpty = true } = {}) {
  const pool = getPool();
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(schemaSql);

  if (seedIfEmpty) {
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM users');
    if (rows[0].count === 0) {
      const demoHash = hashPassword('demo1234');
      await pool.query(
        `INSERT INTO users (username, email, password_hash)
         VALUES ('demo', 'demo@anitrack.app', $1)`,
        [demoHash]
      );

      const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');
      await pool.query(seedSql);
    }
  }
}

export async function resetInMemoryDatabase() {
  poolInstance = null;
  await initDatabase({ seedIfEmpty: true });
}
