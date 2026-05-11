/* ============================================
   CACHE.JS - Advanced Caching System
   ============================================ */

const DB_NAME = 'WeatherAppDB';
const DB_VERSION = 1;
const STORES = {
    WEATHER_DATA: 'weatherData',
    FORECAST_DATA: 'forecastData',
    CITY_DATA: 'cityData',
    ANALYTICS: 'analytics'
};

const CACHE_CONFIG = {
    WEATHER_TTL: 30 * 60 * 1000,
    FORECAST_TTL: 60 * 60 * 1000,
    CITY_TTL: 24 * 60 * 60 * 1000,
    MAX_CACHE_SIZE: 50 * 1024 * 1024
};

const CacheManager = {
    db: null,
    initialized: false,
    initPromise: null,
    stats: {
        hits: 0,
        misses: 0,
        size: 0
    },

    async init() {
        if (this.initialized && this.db) {
            return this.db;
        }

        if (this.initPromise) {
            return this.initPromise;
        }

        this.initPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                console.error('IndexedDB error:', request.error);
                this.initPromise = null;
                reject(request.error);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                Object.values(STORES).forEach((storeName) => {
                    if (!db.objectStoreNames.contains(storeName)) {
                        db.createObjectStore(storeName, { keyPath: 'id' });
                    }
                });
            };

            request.onsuccess = () => {
                this.db = request.result;
                this.initialized = true;
                resolve(this.db);
            };
        });

        return this.initPromise;
    },

    async set(storeName, id, data, ttl = null) {
        try {
            await this.init();
            const cacheEntry = {
                id,
                data,
                timestamp: Date.now(),
                ttl: ttl || (storeName === STORES.WEATHER_DATA ? CACHE_CONFIG.WEATHER_TTL : CACHE_CONFIG.FORECAST_TTL),
                size: JSON.stringify(data).length
            };

            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.put(cacheEntry);

                request.onsuccess = () => {
                    this.stats.size += cacheEntry.size;
                    resolve(true);
                };

                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('Cache set error:', error);
            return false;
        }
    },

    async get(storeName, id) {
        try {
            await this.init();
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.get(id);

                request.onsuccess = () => {
                    const result = request.result;

                    if (!result) {
                        this.stats.misses++;
                        resolve(null);
                        return;
                    }

                    if (Date.now() - result.timestamp > result.ttl) {
                        this.delete(storeName, id);
                        this.stats.misses++;
                        resolve(null);
                        return;
                    }

                    this.stats.hits++;
                    resolve(result.data);
                };

                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    },

    async delete(storeName, id) {
        try {
            await this.init();
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.delete(id);
                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('Cache delete error:', error);
            return false;
        }
    },

    async clear(storeName) {
        try {
            await this.init();
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.clear();
                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('Cache clear error:', error);
            return false;
        }
    },

    async getAll(storeName) {
        try {
            await this.init();
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.getAll();
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('Cache getAll error:', error);
            return [];
        }
    },

    getStats() {
        return {
            ...this.stats,
            hitRate: this.stats.hits + this.stats.misses > 0
                ? `${((this.stats.hits / (this.stats.hits + this.stats.misses)) * 100).toFixed(2)}%`
                : '0%',
            totalRequests: this.stats.hits + this.stats.misses
        };
    },

    resetStats() {
        this.stats = { hits: 0, misses: 0, size: 0 };
    },

    async exists(storeName, id) {
        const data = await this.get(storeName, id);
        return data !== null;
    },

    async getSize(storeName) {
        const allEntries = await this.getAll(storeName);
        return allEntries.reduce((size, entry) => size + (entry.size || 0), 0);
    },

    async prune(storeName) {
        const entries = await this.getAll(storeName);
        const now = Date.now();
        let pruned = 0;

        for (const entry of entries) {
            if (now - entry.timestamp > entry.ttl) {
                await this.delete(storeName, entry.id);
                pruned++;
            }
        }

        return pruned;
    },

    isOffline() {
        return !navigator.onLine;
    },

    onConnectionChange(callback) {
        window.addEventListener('online', () => callback(true));
        window.addEventListener('offline', () => callback(false));
    }
};

console.log('Cache manager loaded');
