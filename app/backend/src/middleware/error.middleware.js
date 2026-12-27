const ApiError = require('../utils/apiError');
const { env } = require('../config/env');

const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    const label = field.charAt(0).toUpperCase() + field.slice(1);
    return new ApiError(409, `${label} is already in use.`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return new ApiError(400, errors[0]?.message || 'Validation failed.', errors);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return new ApiError(401, 'Invalid authentication token.');
  }
  if (err.name === 'TokenExpiredError') {
    return new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return new ApiError(400, 'Malformed JSON request body.');
  }

  return null;
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  const normalized = normalizeError(err);

  if (normalized) {
    const payload = {
      success: false,
      message: normalized.message,
    };
    if (normalized.errors) {
      payload.errors = normalized.errors;
    }
    return res.status(normalized.statusCode).json(payload);
  }

  if (env.NODE_ENV !== 'production') {
    console.error('Unhandled error:', err);
  } else {
    console.error('Unhandled error:', err.message);
  }

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again later.',
  });
};

module.exports = { notFoundHandler, errorHandler };

