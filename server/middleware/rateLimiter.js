const ipRequestMap = new Map();

// Periodic cleanup of rate limits every 5 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of ipRequestMap.entries()) {
    if (now > data.resetTime) {
      ipRequestMap.delete(ip);
    }
  }
}, 5 * 60 * 1000);

export const rateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 60 * 1000; // 1 minute window
  const maxRequests = options.max || 100; // default 100 requests per window

  return (req, res, next) => {
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const now = Date.now();

    if (!ipRequestMap.has(ip)) {
      ipRequestMap.set(ip, {
        requests: 1,
        resetTime: now + windowMs,
      });
      return next();
    }

    const clientData = ipRequestMap.get(ip);

    if (now > clientData.resetTime) {
      // Window expired, reset limit
      clientData.requests = 1;
      clientData.resetTime = now + windowMs;
      return next();
    }

    // Increment request count
    clientData.requests += 1;

    if (clientData.requests > maxRequests) {
      return res.status(429).json({
        status: "error",
        message: `Too many requests from this IP. Please try again after ${Math.ceil((clientData.resetTime - now) / 1000)} seconds.`,
      });
    }

    next();
  };
};
