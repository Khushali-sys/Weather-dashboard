/* ============================================
   STORAGE.JS - LocalStorage Management
   ============================================ */

const STORAGE_KEYS = {
    SEARCH_HISTORY: 'weatherapp_search_history',
    THEME_PREFERENCE: 'weatherapp_theme',
    UNIT_PREFERENCE: 'weatherapp_units',
    LAST_LOCATION: 'weatherapp_last_location'
};

const MAX_HISTORY_ITEMS = 10;

/**
 * Storage utility object
 */
const Storage = {
    /**
     * Save search history
     * @param {object} location - Location object with city and country
     */
    saveSearchHistory(location) {
        try {
            const history = this.getSearchHistory();
            const { city, country } = location;

            // Create history entry
            const entry = {
                city,
                country,
                timestamp: Date.now(),
                displayName: `${city}${country ? ', ' + country : ''}`
            };

            // Remove if already exists to avoid duplicates
            const filtered = history.filter(
                item => item.displayName !== entry.displayName
            );

            // Add new entry at the beginning
            filtered.unshift(entry);

            // Keep only max items
            filtered.splice(MAX_HISTORY_ITEMS);

            localStorage.setItem(
                STORAGE_KEYS.SEARCH_HISTORY,
                JSON.stringify(filtered)
            );

            console.log('✅ Search history saved:', filtered);
        } catch (error) {
            console.error('❌ Error saving search history:', error);
        }
    },

    /**
     * Get search history
     * @returns {array} Array of history items
     */
    getSearchHistory() {
        try {
            const history = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
            return history ? JSON.parse(history) : [];
        } catch (error) {
            console.error('❌ Error getting search history:', error);
            return [];
        }
    },

    /**
     * Clear search history
     */
    clearSearchHistory() {
        try {
            localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
            console.log('✅ Search history cleared');
        } catch (error) {
            console.error('❌ Error clearing search history:', error);
        }
    },

    /**
     * Remove specific item from history
     * @param {string} displayName - Display name of item to remove
     */
    removeFromHistory(displayName) {
        try {
            const history = this.getSearchHistory();
            const filtered = history.filter(item => item.displayName !== displayName);
            localStorage.setItem(
                STORAGE_KEYS.SEARCH_HISTORY,
                JSON.stringify(filtered)
            );
            console.log('✅ Removed from history:', displayName);
        } catch (error) {
            console.error('❌ Error removing from history:', error);
        }
    },

    /**
     * Save theme preference
     * @param {string} theme - Theme name
     */
    saveThemePreference(theme) {
        try {
            localStorage.setItem(STORAGE_KEYS.THEME_PREFERENCE, theme);
            console.log('✅ Theme preference saved:', theme);
        } catch (error) {
            console.error('❌ Error saving theme preference:', error);
        }
    },

    /**
     * Get theme preference
     * @returns {string} Theme preference
     */
    getThemePreference() {
        try {
            return localStorage.getItem(STORAGE_KEYS.THEME_PREFERENCE) || 'auto';
        } catch (error) {
            console.error('❌ Error getting theme preference:', error);
            return 'auto';
        }
    },

    /**
     * Save unit preference
     * @param {string} unit - Temperature unit ('celsius' or 'fahrenheit')
     */
    saveUnitPreference(unit) {
        try {
            localStorage.setItem(STORAGE_KEYS.UNIT_PREFERENCE, unit);
            console.log('✅ Unit preference saved:', unit);
        } catch (error) {
            console.error('❌ Error saving unit preference:', error);
        }
    },

    /**
     * Get unit preference
     * @returns {string} Unit preference
     */
    getUnitPreference() {
        try {
            return localStorage.getItem(STORAGE_KEYS.UNIT_PREFERENCE) || 'celsius';
        } catch (error) {
            console.error('❌ Error getting unit preference:', error);
            return 'celsius';
        }
    },

    /**
     * Save last location
     * @param {object} location - Location object
     */
    saveLastLocation(location) {
        try {
            localStorage.setItem(
                STORAGE_KEYS.LAST_LOCATION,
                JSON.stringify(location)
            );
            console.log('✅ Last location saved:', location);
        } catch (error) {
            console.error('❌ Error saving last location:', error);
        }
    },

    /**
     * Get last location
     * @returns {object|null} Last location or null
     */
    getLastLocation() {
        try {
            const location = localStorage.getItem(STORAGE_KEYS.LAST_LOCATION);
            return location ? JSON.parse(location) : null;
        } catch (error) {
            console.error('❌ Error getting last location:', error);
            return null;
        }
    },

    /**
     * Clear last location
     */
    clearLastLocation() {
        try {
            localStorage.removeItem(STORAGE_KEYS.LAST_LOCATION);
            console.log('✅ Last location cleared');
        } catch (error) {
            console.error('❌ Error clearing last location:', error);
        }
    },

    /**
     * Clear all storage
     */
    clearAll() {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            console.log('✅ All storage cleared');
        } catch (error) {
            console.error('❌ Error clearing all storage:', error);
        }
    },

    /**
     * Get all data (for debugging)
     * @returns {object} All stored data
     */
    getAll() {
        return {
            searchHistory: this.getSearchHistory(),
            themePreference: this.getThemePreference(),
            unitPreference: this.getUnitPreference(),
            lastLocation: this.getLastLocation()
        };
    }
};

console.log('✅ Storage loaded');