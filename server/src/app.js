import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { isUsingInMemoryDb } from './db/index.js';
import { requireAuth } from './middleware/auth.js';
import authRouter from './routes/auth.js';
import externalRouter from './routes/external.js';
import titlesRouter from './routes/titles.js';
import categoriesRouter from './routes/categories.js';
import tagsRouter from './routes/tags.js';
import historyRouter from './routes/history.js';
import statsRouter from './routes/stats.js';
import preferencesRouter from './routes/preferences.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      database: isUsingInMemoryDb() ? 'in-memory' : 'postgresql',
    });
  });

  app.use('/api/auth', authRouter);

  app.use('/api/external', requireAuth, externalRouter);
  app.use('/api/titles', requireAuth, titlesRouter);
  app.use('/api/categories', requireAuth, categoriesRouter);
  app.use('/api/tags', requireAuth, tagsRouter);
  app.use('/api/history', requireAuth, historyRouter);
  app.use('/api/stats', requireAuth, statsRouter);
  app.use('/api/preferences', requireAuth, preferencesRouter);

  // Serve built React frontend in production / single-server mode
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^\/(?!api).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
