import dotenv from "dotenv";
import { createClient } from "redis";

dotenv.config();

let redisClient = null;

export const connectRedis = async () => {
  try {
    redisClient = createClient({
      username: process.env.REDIS_USERNAME,
      password: process.env.REDIS_PASSWORD,
      socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        // Auto-reconnect with exponential backoff, capped at 5 seconds
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error("Redis: max reconnect attempts reached, giving up.");
            return new Error("Redis reconnect limit reached");
          }
          const delay = Math.min(retries * 200, 5000);
          console.log(`Redis: reconnecting in ${delay}ms (attempt ${retries})...`);
          return delay;
        },
      },
    });

    redisClient.on("error", (err) => {
      console.error("Redis Client Error:", err.message);
    });

    redisClient.on("connect", () => {
      console.log("Redis connected successfully");
    });

    redisClient.on("reconnecting", () => {
      console.log("Redis reconnecting...");
    });

    redisClient.on("end", () => {
      console.log("Redis connection closed");
    });

    await redisClient.connect();
    console.log("Redis connection established");
  } catch (error) {
    console.error("Failed to connect to Redis:", error.message);
    // Set to null so rateLimiter can fail open rather than crash
    redisClient = null;
  }
};

// Safe check used before calling any Redis method
export const isRedisReady = () => redisClient !== null && redisClient.isOpen;

export { redisClient };
