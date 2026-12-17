export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(err, req, res, _next) {
  console.error(err);

  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // PostgreSQL unique violation
  if (err.code === '23505') {
    return res.status(409).json({ error: 'A record with that unique value already exists.' });
  }

  // PostgreSQL check / foreign key violation
  if (err.code === '23503' || err.code === '23514') {
    return res.status(400).json({ error: err.message || 'Invalid reference or constraint value.' });
  }

  res.status(500).json({ error: 'Internal server error' });
}
