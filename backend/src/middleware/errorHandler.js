const mongoose = require('mongoose');
const { HttpError } = require('../utils/httpError');
const { isConnectionError } = require('../db');

/** Build a readable 409 message from a MongoDB duplicate-key (E11000) error. */
function describeDuplicate(err) {
  const values = err.keyValue || {};
  const keys = Object.keys(values).length ? Object.keys(values) : Object.keys(err.keyPattern || {});

  if (keys.includes('studentId')) {
    return {
      message: values.studentId
        ? `A student with ID ${values.studentId} already exists.`
        : 'A student with this ID already exists.',
      details: { studentId: 'This student ID is already in use.' },
    };
  }
  if (keys.includes('courseId')) {
    return {
      message: values.courseId
        ? `A course with ID ${values.courseId} already exists.`
        : 'A course with this ID already exists.',
      details: { courseId: 'This course ID is already in use.' },
    };
  }
  if (keys.includes('student') && keys.includes('course')) {
    return { message: 'This student is already enrolled in this course.' };
  }
  return { message: 'This record already exists.' };
}

/**
 * Central error handler. Every error becomes a JSON response: { error, details? }
 * - 400 validation / bad input  - 404 not found  - 409 duplicates
 * - 503 database unavailable    - 500 anything unexpected (logged)
 */
// Express recognizes error handlers by their four parameters, so `next` must stay.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = 500;
  let message = 'Something went wrong on the server. Please try again.';
  let details;

  if (err instanceof HttpError) {
    ({ status, message, details } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'The request body must be valid JSON.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'The request body is too large.';
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    details = Object.fromEntries(
      Object.entries(err.errors).map(([field, fieldError]) => [field, fieldError.message]),
    );
    const messages = Object.values(details);
    message = messages.length === 1 ? messages[0] : 'Please correct the highlighted fields.';
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid value for "${err.path}".`;
  } else if (err.code === 11000) {
    status = 409;
    ({ message, details } = describeDuplicate(err));
  } else if (isConnectionError(err) || (err.name === 'MongooseError' && /connect/i.test(err.message))) {
    status = 503;
    message = 'The database is not available right now. Make sure MongoDB is running locally, then try again.';
  } else if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    // Errors raised by Express itself, e.g. a missing static file.
    status = err.status;
    message = status === 404 ? 'Not found.' : err.message;
  }

  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}:`, status === 503 ? err.message : err);
  }

  const body = { error: message };
  if (details) body.details = details;
  return res.status(status).json(body);
}

module.exports = errorHandler;
