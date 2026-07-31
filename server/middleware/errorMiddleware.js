/**
 * 404 handler — forward to centralized error handler.
 */
export const notFound = (req, res, next) => {
  const err = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(err);
};

/**
 * Global Express error handler.
 */
export const errorHandler = (err, req, res, _next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[error] ${req.method} ${req.originalUrl} → ${statusCode}: ${err.message}`);
  } else {
    console.error(`[error] ${statusCode} ${err.message}`);
  }

  res.status(statusCode);
  res.json({
    message: err.message || 'Server error',
    ...(process.env.NODE_ENV !== 'production' && err.stack ? { stack: err.stack } : {}),
  });
};
