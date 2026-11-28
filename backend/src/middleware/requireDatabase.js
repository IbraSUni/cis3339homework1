const { isDatabaseReady } = require('../db');

/** Answer 503 with a clear message while MongoDB is unavailable instead of hanging. */
function requireDatabase(req, res, next) {
  if (isDatabaseReady()) return next();
  res.set('Retry-After', '5');
  return res.status(503).json({
    error: 'The database is not available right now. Make sure MongoDB is running locally, then try again.',
  });
}

module.exports = requireDatabase;
