const fs = require('fs');
const path = require('path');
const express = require('express');
const { FRONTEND_DIST_DIR } = require('./config');
const { isDatabaseReady } = require('./db');
const requireDatabase = require('./middleware/requireDatabase');
const errorHandler = require('./middleware/errorHandler');
const studentsRouter = require('./routes/students');
const coursesRouter = require('./routes/courses');
const enrollmentsRouter = require('./routes/enrollments');

const INDEX_HTML = path.join(FRONTEND_DIST_DIR, 'index.html');

function createApiRouter() {
  const api = express.Router();

  api.get('/health', (req, res) => {
    res.json({ status: 'ok', database: isDatabaseReady() ? 'connected' : 'unavailable' });
  });

  // Every other API route needs MongoDB.
  api.use(requireDatabase);
  api.use('/students', studentsRouter);
  api.use('/courses', coursesRouter);
  api.use('/enrollments', enrollmentsRouter);

  api.use((req, res) => {
    res.status(404).json({ error: `No API route matches ${req.method} ${req.originalUrl}.` });
  });

  return api;
}

/**
 * Serves index.html for client-side (Vue Router) routes such as /courses so that
 * refreshing or bookmarking any page works instead of returning a 404.
 */
function spaFallback(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  if (!fs.existsSync(INDEX_HTML)) {
    return res
      .status(503)
      .type('text/plain')
      .send('The frontend has not been built yet. Run "npm run build" in the project folder, then "npm start".');
  }

  res.set('Cache-Control', 'no-cache');
  return res.sendFile(INDEX_HTML);
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // REST API
  app.use('/api', createApiRouter());

  // Vue production build. Hashed asset files can be cached for a long time.
  app.use(
    '/assets',
    express.static(path.join(FRONTEND_DIST_DIR, 'assets'), {
      immutable: true,
      maxAge: '1y',
      fallthrough: false,
    }),
  );
  app.use(express.static(FRONTEND_DIST_DIR, { index: false }));
  app.use(spaFallback);

  app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
