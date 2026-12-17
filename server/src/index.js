import dotenv from 'dotenv';
import path from 'path';
import { createApp } from './app.js';
import { initDatabase, isUsingInMemoryDb } from './db/index.js';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await initDatabase({ seedIfEmpty: true });
  const app = createApp();
  app.listen(PORT, () => {
    console.log(
      `AniTrack API listening on http://localhost:${PORT} (${
        isUsingInMemoryDb() ? 'in-memory pg-mem' : 'PostgreSQL'
      })`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start AniTrack server:', err);
  process.exit(1);
});
