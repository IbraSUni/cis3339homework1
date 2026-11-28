const { setTimeout: sleep } = require('timers/promises');
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

// Collections and indexes are created explicitly in initializeDatabase() (below) so the
// server only reports "ready" once the database structure is in place.
mongoose.set('strictQuery', true);
mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);
// Fail fast instead of queueing queries while MongoDB is unreachable.
mongoose.set('bufferCommands', false);

const MODELS = [Student, Course, Enrollment];
const CONNECTION_ERROR_NAMES = new Set([
  'MongooseServerSelectionError',
  'MongoServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoNotConnectedError',
  'MongoTopologyClosedError',
]);

let initialized = false;
let stopping = false;

function isConnectionError(err) {
  return Boolean(err) && CONNECTION_ERROR_NAMES.has(err.name);
}

function isDatabaseReady() {
  return initialized && mongoose.connection.readyState === 1;
}

/** Hide credentials if a URI ever contains them (the submitted .env does not). */
function redact(uri) {
  return uri.replace(/\/\/([^@/]+)@/, '//***@');
}

/**
 * Creates the students, courses, and enrollments collections and their indexes
 * (unique student IDs, unique course IDs, unique student+course enrollments).
 * Safe to run on every start: existing collections are kept and indexes are synced.
 * Works against an empty or nonexistent database, so no manual setup is needed.
 */
async function initializeDatabase() {
  for (const Model of MODELS) {
    try {
      await Model.createCollection();
      await Model.syncIndexes();
    } catch (err) {
      if (isConnectionError(err)) throw err;
      // Not fatal (e.g. old duplicate data blocks a unique index): the API still
      // checks for duplicates before every insert.
      console.warn(`[db] Could not prepare the "${Model.collection.collectionName}" collection: ${err.message}`);
    }
  }
}

function registerConnectionLogging() {
  const { connection } = mongoose;
  connection.on('disconnected', () => {
    if (initialized && !stopping) {
      console.warn('[db] Lost connection to MongoDB. API requests will return 503 until it is back.');
    }
  });
  connection.on('reconnected', () => {
    if (initialized) console.log('[db] Reconnected to MongoDB.');
  });
  // An 'error' listener is required so connection errors are logged instead of crashing the process.
  connection.on('error', (err) => {
    if (initialized && !stopping) console.error(`[db] MongoDB error: ${err.message}`);
  });
}

/**
 * Connects to MongoDB, retrying until it is available, then initializes the
 * database. The HTTP server keeps running in the meantime and the API answers
 * 503 (Service Unavailable) with a clear message until the database is ready.
 */
async function connectDatabase(uri, { retryDelayMs = 5000 } = {}) {
  registerConnectionLogging();
  let attempt = 0;

  while (!stopping) {
    attempt += 1;
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    } catch (err) {
      console.error(`[db] Could not connect to MongoDB at ${redact(uri)} (attempt ${attempt}): ${err.message}`);
      console.error(`[db] Make sure MongoDB Community Edition is running. Retrying in ${retryDelayMs / 1000}s...`);
      await mongoose.disconnect().catch(() => {});
      await sleep(retryDelayMs);
      continue;
    }

    try {
      await initializeDatabase();
    } catch (err) {
      console.error(`[db] Connection lost while preparing the database: ${err.message}. Retrying...`);
      await mongoose.disconnect().catch(() => {});
      await sleep(retryDelayMs);
      continue;
    }

    initialized = true;
    console.log(`[db] Connected to MongoDB database "${mongoose.connection.name}" at ${redact(uri)}`);
    return;
  }
}

async function disconnectDatabase() {
  stopping = true;
  await mongoose.disconnect().catch(() => {});
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  initializeDatabase,
  isConnectionError,
  isDatabaseReady,
};
