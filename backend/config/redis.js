/**
 * Redis Configuration & Connection
 */

import { createClient } from 'redis';
import logger from '../src/utils/logger.js';

let redisClient;

/**
 * Connect to Redis
 */
export async function connectRedis() {
    try {
        redisClient = createClient({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT) || 6379,
            password: process.env.REDIS_PASSWORD || undefined,
            socket: {
                reconnectStrategy: (retries) => {
                    if (retries > 10) {
                        logger.error('❌ Too many retries. Giving up.');
                        return new Error('Max retries exceeded');
                    }
                    return retries * 100;
                }
            }
        });

        redisClient.on('error', (err) => {
            logger.error('❌ Redis Client Error:', err);
        });

        redisClient.on('connect', () => {
            logger.info('✅ Connected to Redis');
        });

        redisClient.on('ready', () => {
            logger.info('✅ Redis is ready');
        });

        redisClient.on('reconnecting', () => {
            logger.warn('⚠️  Reconnecting to Redis...');
        });

        await redisClient.connect();
        return redisClient;
    } catch (error) {
        logger.error('❌ Redis connection failed:', error.message);
        throw error;
    }
}

/**
 * Get Redis Client
 */
export function getRedisClient() {
    if (!redisClient) {
        throw new Error('Redis client not initialized');
    }
    return redisClient;
}

/**
 * Disconnect from Redis
 */
export async function disconnectRedis() {
    try {
        if (redisClient) {
            await redisClient.quit();
            logger.info('✅ Redis disconnected');
        }
    } catch (error) {
        logger.error('❌ Error disconnecting Redis:', error.message);
        throw error;
    }
}

/**
 * Cache Operations
 */
export const cacheOps = {
    /**
     * Set cache value
     */
    async set(key, value, ttl = 3600) {
        try {
            const client = getRedisClient();
            await client.setEx(key, ttl, JSON.stringify(value));
            logger.debug(`Cache SET: ${key}`);
        } catch (error) {
            logger.error('❌ Cache SET error:', error.message);
        }
    },

    /**
     * Get cache value
     */
    async get(key) {
        try {
            const client = getRedisClient();
            const data = await client.get(key);
            if (data) {
                logger.debug(`Cache HIT: ${key}`);
                return JSON.parse(data);
            }
            logger.debug(`Cache MISS: ${key}`);
            return null;
        } catch (error) {
            logger.error('❌ Cache GET error:', error.message);
            return null;
        }
    },

    /**
     * Delete cache value
     */
    async delete(key) {
        try {
            const client = getRedisClient();
            await client.del(key);
            logger.debug(`Cache DEL: ${key}`);
        } catch (error) {
            logger.error('❌ Cache DEL error:', error.message);
        }
    },

    /**
     * Delete cache by pattern
     */
    async deletePattern(pattern) {
        try {
            const client = getRedisClient();
            const keys = await client.keys(pattern);
            if (keys.length > 0) {
                await client.del(keys);
                logger.debug(`Cache DEL PATTERN: ${pattern} (${keys.length} keys)`);
            }
        } catch (error) {
            logger.error('❌ Cache DEL PATTERN error:', error.message);
        }
    },

    /**
     * Clear all cache
     */
    async clear() {
        try {
            const client = getRedisClient();
            await client.flushDb();
            logger.info('Cache cleared');
        } catch (error) {
            logger.error('❌ Cache CLEAR error:', error.message);
        }
    },

    /**
     * Get cache info
     */
    async info() {
        try {
            const client = getRedisClient();
            const info = await client.info('memory');
            return info;
        } catch (error) {
            logger.error('❌ Cache INFO error:', error.message);
            return null;
        }
    }
};

/**
 * Check Redis Health
 */
export async function checkRedisHealth() {
    try {
        const client = getRedisClient();
        const pong = await client.ping();
        return pong === 'PONG';
    } catch (error) {
        logger.error('❌ Redis health check failed:', error.message);
        return false;
    }
}

export { redisClient };
export default { connectRedis, disconnectRedis, getRedisClient, cacheOps, checkRedisHealth };