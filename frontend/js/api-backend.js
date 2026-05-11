/* ============================================
   API-BACKEND.JS - Backend API Integration
   Uses the Node.js backend server instead of 
   direct WeatherAPI.com calls
   ============================================ */

// Backend API base URL - change this to your backend server URL
const BACKEND_API_BASE_URL = window.location.origin + '/api';

// Check if we should use backend mode
const USE_BACKEND = typeof BACKEND_API_BASE_URL !== 'undefined';

/**
 * Make a fetch request to the backend API
 */
async function backendFetch(endpoint, options = {}) {
  const url = `${BACKEND_API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const response = await fetch(url, { ...defaultOptions, ...options });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.status}`);
  }
  
  return response.json();
}

/**
 * Build cache key
 */
function buildCacheKey(prefix, value) {
  return `${prefix}:${value}`.toLowerCase();
}

/**
 * Track API metrics
 */
function trackApiMetrics(endpoint, startedAt, success, errorMessage = null) {
  if (typeof AnalyticsManager === 'undefined') {
    return;
  }
  
  const duration = Math.round(performance.now() - startedAt);
  AnalyticsManager.trackAPICall(endpoint, duration, success, errorMessage);
}

/**
 * Weather Backend API utility object
 */
const WeatherBackendAPI = {
  /**
   * Fetch current weather data
   * @param {string} city - City name
   * @param {string} countryCode - Optional country code
   * @returns {Promise<object>} Weather data
   */
  async getCurrentWeather(city, countryCode = '') {
    const startedAt = performance.now();
    const query = countryCode ? `${city}, ${countryCode}` : city;
    
    try {
      const data = await backendFetch(`/weather/current?q=${encodeURIComponent(query)}`);
      trackApiMetrics('weather/current', startedAt, true);
      console.log('Current weather fetched from backend:', data);
      return data;
    } catch (error) {
      trackApiMetrics('weather/current', startedAt, false, error.message);
      console.error('Error fetching current weather from backend:', error);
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
    
    try {
      const data = await backendFetch(`/weather/forecast?lat=${latitude}&lon=${longitude}`);
      trackApiMetrics('weather/forecast', startedAt, true);
      console.log('Forecast fetched from backend:', data);
      return data;
    } catch (error) {
      trackApiMetrics('weather/forecast', startedAt, false, error.message);
      console.error('Error fetching forecast from backend:', error);
      throw error;
    }
  },

  /**
   * Get weather by coordinates
   * @param {number} latitude - Latitude
   * @param {number} longitude - Longitude
   * @returns {Promise<object>} Weather data
   */
  async getWeatherByCoordinates(latitude, longitude) {
    const startedAt = performance.now();
    
    try {
      const data = await backendFetch(`/weather/by-coords?lat=${latitude}&lon=${longitude}`);
      trackApiMetrics('weather/coords', startedAt, true);
      console.log('Weather by coordinates fetched from backend:', data);
      return data;
    } catch (error) {
      trackApiMetrics('weather/coords', startedAt, false, error.message);
      console.error('Error fetching weather by coordinates from backend:', error);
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
      const data = await backendFetch(`/weather/suggestions?q=${encodeURIComponent(query)}`);
      console.log('City suggestions fetched from backend:', data);
      return data;
    } catch (error) {
      console.error('Error fetching suggestions from backend:', error);
      return [];
    }
  },

  /**
   * Get complete weather data (current + forecast)
   * @param {string} city - City name
   * @param {string} countryCode - Optional country name
   * @returns {Promise<object>} Complete weather data
   */
  async getCompleteWeatherData(city, countryCode = '') {
    const startedAt = performance.now();
    const query = countryCode ? `${city}, ${countryCode}` : city;
    
    try {
      const data = await backendFetch(`/weather/complete?q=${encodeURIComponent(query)}`);
      trackApiMetrics('weather/complete', startedAt, true);
      console.log('Complete weather data fetched from backend:', data);
      return data;
    } catch (error) {
      trackApiMetrics('weather/complete', startedAt, false, error.message);
      console.error('Error getting complete weather data from backend:', error);
      throw error;
    }
  },

  /**
   * Validate the backend API connection
   * @returns {Promise<boolean>} True if backend is available
   */
  async validateApiKey() {
    try {
      const data = await backendFetch('/weather/validate-key');
      return data.valid;
    } catch (error) {
      console.error('Error validating backend API:', error);
      return false;
    }
  }
};

/**
 * Favorites Backend API
 */
const FavoritesBackendAPI = {
  /**
   * Get all favorites
   */
  async getFavorites() {
    try {
      return await backendFetch('/favorites');
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return [];
    }
  },

  /**
   * Add a favorite
   */
  async addFavorite(city, country = '') {
    try {
      return await backendFetch('/favorites', {
        method: 'POST',
        body: JSON.stringify({ city, country })
      });
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw error;
    }
  },

  /**
   * Remove a favorite
   */
  async removeFavorite(id) {
    try {
      return await backendFetch(`/favorites/${id}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw error;
    }
  }
};

/**
 * Analytics Backend API
 */
const AnalyticsBackendAPI = {
  /**
   * Track an event
   */
  async trackEvent(type, data = {}) {
    try {
      await backendFetch('/analytics/track', {
        method: 'POST',
        body: JSON.stringify({ type, ...data })
      });
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  },

  /**
   * Get analytics report
   */
  async getReport() {
    try {
      return await backendFetch('/analytics/report');
    } catch (error) {
      console.error('Error fetching analytics report:', error);
      return null;
    }
  },

  /**
   * Start a session
   */
  async startSession() {
    try {
      const data = await backendFetch('/analytics/session', {
        method: 'POST',
        body: JSON.stringify({ action: 'start' })
      });
      return data.sessionId;
    } catch (error) {
      console.error('Error starting session:', error);
      return null;
    }
  }
};

/**
 * Storage Backend API
 */
const StorageBackendAPI = {
  /**
   * Get a value
   */
  async get(key) {
    try {
      const data = await backendFetch(`/storage/${encodeURIComponent(key)}`);
      return data.value;
    } catch (error) {
      return null;
    }
  },

  /**
   * Set a value
   */
  async set(key, value, ttl = null) {
    try {
      return await backendFetch(`/storage/${encodeURIComponent(key)}`, {
        method: 'POST',
        body: JSON.stringify({ value, ttl })
      });
    } catch (error) {
      console.error('Error setting storage value:', error);
    }
  },

  /**
   * Delete a value
   */
  async delete(key) {
    try {
      return await backendFetch(`/storage/${encodeURIComponent(key)}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error deleting storage value:', error);
    }
  }
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    WeatherBackendAPI,
    FavoritesBackendAPI,
    AnalyticsBackendAPI,
    StorageBackendAPI,
    BACKEND_API_BASE_URL
  };
}

console.log('Backend API module loaded. Base URL:', BACKEND_API_BASE_URL);