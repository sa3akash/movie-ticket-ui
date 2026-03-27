import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const globalForRedis = global as unknown as { redis: Redis };

export const redis =
  globalForRedis.redis ||
  new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
  });

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis;

/**
 * Acquire a distributed lock. Returns true if acquired, false otherwise.
 * @param key Lock key
 * @param ttlSeconds Time to live in seconds
 */
export async function acquireLock(key: string, ttlSeconds: number = 60): Promise<boolean> {
  try {
    const result = await redis.set(key, 'locked', 'EX', ttlSeconds, 'NX');
    return result === 'OK';
  } catch (e) {
    console.warn("Redis Error (Bypassing lock for now):", e);
    return true; // fallback to DB constraints if Redis is unreachable
  }
}

export async function releaseLock(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (e) {
    // Ignore release error
  }
}
