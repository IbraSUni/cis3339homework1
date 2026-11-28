const path = require('path');
const dotenv = require('dotenv');

// The .env file lives in the project root. Resolving it from this file (instead of
// the current working directory) means the server finds it whether it is started
// from the project root (`npm start`) or from the backend folder (`node server.js`).
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const ENV_FILE = path.join(ROOT_DIR, '.env');

const result = dotenv.config({ path: ENV_FILE, quiet: true });
if (result.error) {
  console.warn(`[config] Could not read ${ENV_FILE}: ${result.error.message}`);
}

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/cis3339_homework1';

if (!process.env.MONGODB_URI) {
  console.warn(`[config] MONGODB_URI is not set. Falling back to ${DEFAULT_MONGODB_URI}`);
}

const port = Number.parseInt(process.env.PORT, 10);

module.exports = {
  ROOT_DIR,
  MONGODB_URI: process.env.MONGODB_URI || DEFAULT_MONGODB_URI,
  PORT: Number.isInteger(port) && port > 0 ? port : 3000,
  // Production build output created by `npm run build` (Vite).
  FRONTEND_DIST_DIR: path.join(ROOT_DIR, 'frontend', 'dist'),
};
