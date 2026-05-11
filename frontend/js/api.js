/* ============================================
   API.JS - WeatherAPI.com Integration
   ============================================ */

// IMPORTANT: Replace with your own API key from weatherapi.com.
// For local testing you can set window.WEATHER_API_KEY before this file loads,
// or temporarily replace the placeholder below without committing it.
const API_KEY = window.WEATHER_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = 'https://api.weatherapi.com/v1';

// Check if API key is set
if (API_KEY === 'YOUR_API_KEY_HERE') {
    console.warn('API_KEY not configured. Get your free key at https://www.weatherapi.com/');
}

/**
 * Build query text from city/country inputs
 * @param {string} city - City name
 * @param {string} country - Optional country name
 * @returns {string} Query string
 */
function buildLocationQuery(city, country = '') {
    return country ? `${city}, ${country}` : city;
}

/**
 * Build a readable WeatherAPI error from response body
 * @param {Response} response - Fetch response
 * @param {string} fallbackMessage - Fallback message
 * @returns {Promise<Error>} Error with API detail when available
 */
async function createApiError(response, fallbackMessage) {
    try {
        const errorData = await response.json();
        const apiMessage = errorData?.error?.message || errorData?.message;

        if (apiMessage) {
            return new Error(`WeatherAPI error ${response.status}: ${apiMessage}`);
        }
    } catch (parseError) {
        console.warn('Unable to parse API error response:', parseError);
    }

    return new Error(fallbackMessage);
}

/**
 * Convert WeatherAPI current response into the shape used by the app
 * @param {object} data - WeatherAPI response
 * @returns {object} Normalized current weather data
 */
function normalizeCurrentWeather(data) {
    return {
        name: data.location.name,
        coord: {
            lat: data.location.lat,
            lon: data.location.lon
        },
        sys: {
            country: data.location.country
        },
        weather: [
            {
                main: data.current.condition.text,
                description: data.current.condition.text.toLowerCase(),
                icon: data.current.condition.icon
            }
        ],
        main: {
            temp: data.current.temp_c,
            feels_like: data.current.feelslike_c,
            humidity: data.current.humidity,
            pressure: data.current.pressure_mb
        },
        wind: {
            speed: data.current.wind_kph / 3.6
        },
        visibility: Math.round(data.current.vis_km * 1000),
        clouds: {
            all: data.current.cloud
        }
    };
}

/**
 * Convert WeatherAPI forecast days into the shape used by the app
 * @param {object} data - WeatherAPI forecast response
 * @returns {object} Normalized forecast object
 */
function normalizeForecast(data) {
    const list = (data.forecast?.forecastday || []).map(day => {
        const noonTimestamp = Math.floor(new Date(`${day.date}T12:00:00`).getTime() / 1000);

        return {
            dt: noonTimestamp,
            main: {
                temp_max: day.day.maxtemp_c,
                temp_min: day.day.mintemp_c,
                temp: day.day.avgtemp_c
            },
            weather: [
                {
                    main: day.day.condition.text,
                    description: day.day.condition.text.toLowerCase(),
                    icon: day.day.condition.icon
                }
            ],
            wind: {
                speed: day.day.maxwind_kph / 3.6
            }
        };
    });

    return { list };
}

function buildCacheKey(prefix, value) {
    return `${prefix}:${value}`.toLowerCase();
}

async function getCachedData(storeName, key) {
    if (typeof CacheManager === 'undefined' || typeof STORES === 'undefined' || !storeName) {
        return null;
    }

    try {
        return await CacheManager.get(storeName, key);
    } catch (error) {
        console.warn('Cache read failed:', error);
        return null;
    }
}

async function setCachedData(storeName, key, data) {
    if (typeof CacheManager === 'undefined' || typeof STORES === 'undefined' || !storeName) {
        return;
    }

    try {
        await CacheManager.set(storeName, key, data);
    } catch (error) {
        console.warn('Cache write failed:', error);
    }
}

function trackApiMetrics(endpoint, startedAt, success, errorMessage = null) {
    if (typeof AnalyticsManager === 'undefined') {
        return;
    }

    const duration = Math.round(performance.now() - startedAt);
    AnalyticsManager.trackAPICall(endpoint, duration, success, errorMessage);
}

/**
 * Weather API utility object
 */
const WeatherAPI = {
    /**
     * Fetch current weather data
     * @param {string} city - City name
     * @param {string} countryCode - Optional country or region
     * @returns {Promise<object>} Weather data
     */
    async getCurrentWeather(city, countryCode = '') {
        const startedAt = performance.now();
        const query = buildLocationQuery(city, countryCode);
        const cacheKey = buildCacheKey('current', query);
        const weatherStore = typeof STORES !== 'undefined' ? STORES.WEATHER_DATA : null;

        try {
            if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
                throw new Error('API key not configured. Please add your WeatherAPI key to js/api.js');
            }

            const cached = await getCachedData(weatherStore, cacheKey);
            if (cached) {
                trackApiMetrics('weather/current:cache', startedAt, true);
                return cached;
            }

            const url = `${BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(query)}&aqi=no`;

            console.log('Fetching current weather for:', query);

            const response = await fetch(url);

            if (!response.ok) {
                throw await createApiError(
                    response,
                    `Weather API Error: ${response.status}`
                );
            }

            const data = await response.json();
            const normalizedData = normalizeCurrentWeather(data);
            await setCachedData(weatherStore, cacheKey, normalizedData);
            trackApiMetrics('weather/current', startedAt, true);
            console.log('Current weather fetched:', normalizedData);
            return normalizedData;
        } catch (error) {
            trackApiMetrics('weather/current', startedAt, false, error.message);
            console.error('Error fetching current weather:', error);
            throw error;
        }
    },

    /**
     * Fetch 5-day forecast
     * @param {number} latitude - Latitude
     * @param {number} longitude - Longitude
     * @returns {Promise<object>} Forecast data
     */
    async getForecast(latitude, longitude) {
        const startedAt = performance.now();
        const query = `${latitude},${longitude}`;
        const cacheKey = buildCacheKey('forecast', query);
        const forecastStore = typeof STORES !== 'undefined' ? STORES.FORECAST_DATA : null;

        try {
            if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
                throw new Error('API key not configured');
            }

            const cached = await getCachedData(forecastStore, cacheKey);
            if (cached) {
                trackApiMetrics('weather/forecast:cache', startedAt, true);
                return cached;
            }

            const url = `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(query)}&days=5&aqi=no&alerts=no`;

            console.log('Fetching forecast for coordinates:', latitude, longitude);

            const response = await fetch(url);

            if (!response.ok) {
                throw await createApiError(
                    response,
                    `Forecast API Error: ${response.status}`
                );
            }

            const data = await response.json();
            const normalizedForecast = normalizeForecast(data);
            await setCachedData(forecastStore, cacheKey, normalizedForecast);
            trackApiMetrics('weather/forecast', startedAt, true);
            console.log('Forecast fetched:', normalizedForecast);
            return normalizedForecast;
        } catch (error) {
            trackApiMetrics('weather/forecast', startedAt, false, error.message);
            console.error('Error fetching forecast:', error);
            throw error;
        }
    },

    /**
     * Get weather by coordinates (latitude, longitude)
     * @param {number} latitude - Latitude
     * @param {number} longitude - Longitude
     * @returns {Promise<object>} Weather data
     */
    async getWeatherByCoordinates(latitude, longitude) {
        const startedAt = performance.now();
        const query = `${latitude},${longitude}`;
        const cacheKey = buildCacheKey('coords', query);
        const weatherStore = typeof STORES !== 'undefined' ? STORES.WEATHER_DATA : null;

        try {
            if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
                throw new Error('API key not configured');
            }

            const cached = await getCachedData(weatherStore, cacheKey);
            if (cached) {
                trackApiMetrics('weather/coords:cache', startedAt, true);
                return cached;
            }

            const url = `${BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(query)}&aqi=no`;

            console.log('Fetching weather for coordinates:', latitude, longitude);

            const response = await fetch(url);

            if (!response.ok) {
                throw await createApiError(
                    response,
                    `Weather API Error: ${response.status}`
                );
            }

            const data = await response.json();
            const normalizedData = normalizeCurrentWeather(data);
            await setCachedData(weatherStore, cacheKey, normalizedData);
            trackApiMetrics('weather/coords', startedAt, true);
            console.log('Weather by coordinates fetched:', normalizedData);
            return normalizedData;
        } catch (error) {
            trackApiMetrics('weather/coords', startedAt, false, error.message);
            console.error('Error fetching weather by coordinates:', error);
            throw error;
        }
    },

    /**
     * Get city suggestions (autocomplete)
     * @param {string} query - Search query
     * @returns {Promise<array>} Array of city suggestions
     */
    async getCitySuggestions(query) {
        try {
            const url = `${BASE_URL}/search.json?key=${API_KEY}&q=${encodeURIComponent(query)}`;

            console.log('Fetching city suggestions for:', query);

            const response = await fetch(url);

            if (!response.ok) {
                throw await createApiError(
                    response,
                    `Suggestions API Error: ${response.status}`
                );
            }

            const data = await response.json();
            const suggestions = data.slice(0, 5).map(item => ({
                city: item.name,
                country: item.country,
                latitude: item.lat,
                longitude: item.lon,
                displayName: `${item.name}${item.country ? ', ' + item.country : ''}`
            }));

            console.log('City suggestions fetched:', suggestions);
            return suggestions;
        } catch (error) {
            console.error('Error fetching suggestions:', error);
            return [];
        }
    },

    /**
     * Get complete weather data
     * @param {string} city - City name
     * @param {string} countryCode - Optional country name
     * @returns {Promise<object>} Complete weather data with current and forecast
     */
    async getCompleteWeatherData(city, countryCode = '') {
        const startedAt = performance.now();
        const query = buildLocationQuery(city, countryCode);
        const currentCacheKey = buildCacheKey('current', query);
        const forecastCacheKey = buildCacheKey('forecast', query);
        const weatherStore = typeof STORES !== 'undefined' ? STORES.WEATHER_DATA : null;
        const forecastStore = typeof STORES !== 'undefined' ? STORES.FORECAST_DATA : null;

        try {
            if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
                throw new Error('API key not configured. Please add your WeatherAPI key to js/api.js');
            }

            const cachedCurrent = await getCachedData(weatherStore, currentCacheKey);
            const cachedForecast = await getCachedData(forecastStore, forecastCacheKey);

            if (cachedCurrent && cachedForecast) {
                trackApiMetrics('weather/complete:cache', startedAt, true);
                return {
                    current: cachedCurrent,
                    forecast: cachedForecast
                };
            }

            const url = `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(query)}&days=5&aqi=no&alerts=no`;

            console.log('Fetching complete weather data for:', query);

            const response = await fetch(url);

            if (!response.ok) {
                throw await createApiError(
                    response,
                    `Weather API Error: ${response.status}`
                );
            }

            const data = await response.json();
            const normalizedCurrent = normalizeCurrentWeather(data);
            const normalizedForecast = normalizeForecast(data);

            await Promise.all([
                setCachedData(weatherStore, currentCacheKey, normalizedCurrent),
                setCachedData(forecastStore, forecastCacheKey, normalizedForecast)
            ]);
            trackApiMetrics('weather/complete', startedAt, true);

            return {
                current: normalizedCurrent,
                forecast: normalizedForecast
            };
        } catch (error) {
            trackApiMetrics('weather/complete', startedAt, false, error.message);
            console.error('Error getting complete weather data:', error);
            throw error;
        }
    },

    /**
     * Validate API key
     * @returns {Promise<boolean>} True if API key is valid
     */
    async validateApiKey() {
        try {
            if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
                return false;
            }

            const response = await fetch(
                `${BASE_URL}/current.json?key=${API_KEY}&q=London&aqi=no`
            );

            return response.ok;
        } catch (error) {
            console.error('Error validating API key:', error);
            return false;
        }
    }
};

console.log('API module loaded');
