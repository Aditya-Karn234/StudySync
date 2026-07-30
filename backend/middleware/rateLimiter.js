import { redisClient, isRedisReady } from "../config/redis.js";

/**
 * Creates a Redis-based fixed-window rate limiter middleware.
 * Fails open (allows the request) if Redis is unavailable.
 */
const createRateLimiter = ({ prefix, limit, windowInSeconds }) => {
  return async (req, res, next) => {
    // If Redis isn't connected, fail open and let the request through
    if (!isRedisReady()) {
      return next();
    }

    try {
      const userId = req.user?._id?.toString();

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized user for rate limiting",
          statusCode: 401,
        });
      }

      const key = `ratelimit:${prefix}:${userId}`;

      const currentCount = await redisClient.incr(key);

      if (currentCount === 1) {
        await redisClient.expire(key, windowInSeconds);
      }

      const ttl = await redisClient.ttl(key);

      if (currentCount > limit) {
        return res.status(429).json({
          success: false,
          error: `Too many ${prefix} requests. Please try again after ${ttl} seconds.`,
          statusCode: 429,
          retryAfterSeconds: ttl,
        });
      }

      console.log(
        `[RateLimit] ${prefix} | user=${userId} | count=${currentCount}/${limit} | ttl=${ttl}s`
      );

      next();
    } catch (error) {
      console.error("Rate limiter error:", error.message);
      // Fail open: Redis issue should not block app functionality
      next();
    }
  };
};

export const flashcardRateLimiter = createRateLimiter({
  prefix: "flashcards",
  limit: 2,
  windowInSeconds: 60,
});

export const quizRateLimiter = createRateLimiter({
  prefix: "quiz",
  limit: 2,
  windowInSeconds: 60,
});

export const summaryRateLimiter = createRateLimiter({
  prefix: "summary",
  limit: 5,
  windowInSeconds: 60,
});

export const chatRateLimiter = createRateLimiter({
  prefix: "chat",
  limit: 5,
  windowInSeconds: 60,
});

export const explainConceptRateLimiter = createRateLimiter({
  prefix: "explain-concept",
  limit: 3,
  windowInSeconds: 60,
});

export default createRateLimiter;
