const { PORT, MONGODB_URI } = require('./src/config');
const { createApp } = require('./src/app');
const { connectDatabase, disconnectDatabase } = require('./src/db');

const app = createApp();

const server = app.listen(PORT, (err) => {
  if (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other program or change PORT in .env.`);
    } else {
      console.error('Could not start the server:', err);
    }
    process.exit(1);
  }
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Connect in the background (with retries) so the server starts even if MongoDB
// is still starting up. The API reports 503 until the database is ready.
connectDatabase(MONGODB_URI);

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${signal} received. Shutting down...`);
  server.close();
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
