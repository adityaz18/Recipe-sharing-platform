// Simple in-memory rate limiter (use express-rate-limit in production)
const requestCounts = new Map();

const rateLimiter = (maxRequests = 100, windowMs = 15 * 60 * 1000) => (req, res, next) => {
  const key = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!requestCounts.has(key)) {
    requestCounts.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }

  const record = requestCounts.get(key);
  if (now > record.resetAt) {
    record.count = 1;
    record.resetAt = now + windowMs;
    return next();
  }

  if (record.count >= maxRequests) {
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
      retryAfter: Math.ceil((record.resetAt - now) / 1000),
    });
  }

  record.count += 1;
  next();
};

// Cleanup old entries every 30 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of requestCounts.entries()) {
    if (now > record.resetAt) requestCounts.delete(key);
  }
}, 30 * 60 * 1000);

module.exports = { rateLimiter };
