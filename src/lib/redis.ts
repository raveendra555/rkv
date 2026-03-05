import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(): Redis {
  const client = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => Math.min(times * 100, 3000),
    enableReadyCheck: true,
    lazyConnect: true,
  });

  client.on("error", (err) => {
    console.error("[Redis] Connection error:", err.message);
  });

  client.on("connect", () => {
    console.log("[Redis] Connected");
  });

  return client;
}

export const redis =
  globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

// ─── Cache Utilities ──────────────────────────────────────────────────────────

export const CACHE_TTL = {
  SHORT:  60,        // 1 min  – frequently changing data
  MEDIUM: 300,       // 5 min  – hotel listings, search results
  LONG:   3600,      // 1 hr   – hotel details, room info
  DAY:    86400,     // 1 day  – analytics snapshots
} as const;

export const CACHE_KEYS = {
  hotels:         (page: number, filters: string) => `hotels:list:${page}:${filters}`,
  hotel:          (id: string) => `hotel:${id}`,
  hotelRooms:     (id: string) => `hotel:${id}:rooms`,
  hotelAnalytics: (id: string, period: string) => `hotel:${id}:analytics:${period}`,
  platformStats:  () => `platform:stats`,
  userBookings:   (userId: string, page: number) => `user:${userId}:bookings:${page}`,
  searchResults:  (query: string) => `search:${query}`,
} as const;

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttl: number = CACHE_TTL.MEDIUM
): Promise<void> {
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttl);
  } catch (err) {
    console.error("[Redis] Cache set error:", err);
  }
}

export async function cacheDel(...keys: string[]): Promise<void> {
  try {
    if (keys.length > 0) await redis.del(...keys);
  } catch (err) {
    console.error("[Redis] Cache delete error:", err);
  }
}

export async function cacheDelPattern(pattern: string): Promise<void> {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) await redis.del(...keys);
  } catch (err) {
    console.error("[Redis] Cache delete pattern error:", err);
  }
}
