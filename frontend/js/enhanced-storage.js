/* ============================================
   ENHANCED STORAGE.JS - Extended LocalStorage
   Extends storage.js with new features
   ============================================ */

// Enhanced Storage Keys
const ENHANCED_STORAGE_KEYS = {
    ...STORAGE_KEYS,
    FAVORITE_CITIES: 'weatherapp_favorite_cities',
    ALERT_HISTORY: 'weatherapp_alert_history',
    ALERT_THRESHOLDS: 'weatherapp_alert_thresholds',
    THEME_PREFERENCE: 'weatherapp_theme_preference',
    CUSTOM_THEMES: 'weatherapp_custom_themes',
    ANALYTICS_DATA: 'weatherapp_analytics_data',
    COMPARISON_DATA: 'weatherapp_comparison_data',
    NOTIFICATION_SETTINGS: 'weatherapp_notification_settings'
};

// Extend existing Storage object
const EnhancedStorage = {
    ...Storage,

    /**
     * Save favorite cities
     */
    saveFavoriteCities(cities) {
        try {
            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.FAVORITE_CITIES,
                JSON.stringify(cities)
            );
            console.log('✅ Favorite cities saved:', cities.length);
        } catch (error) {
            console.error('❌ Error saving favorites:', error);
        }
    },

    /**
     * Get favorite cities
     */
    getFavoriteCities() {
        try {
            const cities = localStorage.getItem(ENHANCED_STORAGE_KEYS.FAVORITE_CITIES);
            return cities ? JSON.parse(cities) : [];
        } catch (error) {
            console.error('❌ Error getting favorites:', error);
            return [];
        }
    },

    /**
     * Clear favorite cities
     */
    clearFavoriteCities() {
        try {
            localStorage.removeItem(ENHANCED_STORAGE_KEYS.FAVORITE_CITIES);
            console.log('✅ Favorite cities cleared');
        } catch (error) {
            console.error('❌ Error clearing favorites:', error);
        }
    },

    /**
     * Save alert history
     */
    saveAlertHistory(alerts) {
        try {
            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.ALERT_HISTORY,
                JSON.stringify(alerts)
            );
            console.log('✅ Alert history saved:', alerts.length);
        } catch (error) {
            console.error('❌ Error saving alerts:', error);
        }
    },

    /**
     * Get alert history
     */
    getAlertHistory() {
        try {
            const alerts = localStorage.getItem(ENHANCED_STORAGE_KEYS.ALERT_HISTORY);
            return alerts ? JSON.parse(alerts) : [];
        } catch (error) {
            console.error('❌ Error getting alerts:', error);
            return [];
        }
    },

    /**
     * Clear alert history
     */
    clearAlertHistory() {
        try {
            localStorage.removeItem(ENHANCED_STORAGE_KEYS.ALERT_HISTORY);
            console.log('✅ Alert history cleared');
        } catch (error) {
            console.error('❌ Error clearing alerts:', error);
        }
    },

    /**
     * Save alert thresholds
     */
    saveAlertThresholds(thresholds) {
        try {
            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.ALERT_THRESHOLDS,
                JSON.stringify(thresholds)
            );
            console.log('✅ Alert thresholds saved');
        } catch (error) {
            console.error('❌ Error saving thresholds:', error);
        }
    },

    /**
     * Get alert thresholds
     */
    getAlertThresholds() {
        try {
            const thresholds = localStorage.getItem(ENHANCED_STORAGE_KEYS.ALERT_THRESHOLDS);
            return thresholds ? JSON.parse(thresholds) : {};
        } catch (error) {
            console.error('❌ Error getting thresholds:', error);
            return {};
        }
    },

    /**
     * Save custom themes
     */
    saveCustomThemes(themes) {
        try {
            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.CUSTOM_THEMES,
                JSON.stringify(themes)
            );
            console.log('✅ Custom themes saved');
        } catch (error) {
            console.error('❌ Error saving themes:', error);
        }
    },

    /**
     * Get custom themes
     */
    getCustomThemes() {
        try {
            const themes = localStorage.getItem(ENHANCED_STORAGE_KEYS.CUSTOM_THEMES);
            return themes ? JSON.parse(themes) : {};
        } catch (error) {
            console.error('❌ Error getting themes:', error);
            return {};
        }
    },

    /**
     * Save comparison data
     */
    saveComparisonData(data) {
        try {
            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.COMPARISON_DATA,
                JSON.stringify(data)
            );
            console.log('✅ Comparison data saved');
        } catch (error) {
            console.error('❌ Error saving comparison:', error);
        }
    },

    /**
     * Get comparison data
     */
    getComparisonData() {
        try {
            const data = localStorage.getItem(ENHANCED_STORAGE_KEYS.COMPARISON_DATA);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('❌ Error getting comparison:', error);
            return null;
        }
    },

    /**
     * Save notification settings
     */
    saveNotificationSettings(settings) {
        try {
            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.NOTIFICATION_SETTINGS,
                JSON.stringify(settings)
            );
            console.log('✅ Notification settings saved');
        } catch (error) {
            console.error('❌ Error saving settings:', error);
        }
    },

    /**
     * Get notification settings
     */
    getNotificationSettings() {
        try {
            const settings = localStorage.getItem(ENHANCED_STORAGE_KEYS.NOTIFICATION_SETTINGS);
            return settings ? JSON.parse(settings) : {
                enabled: true,
                soundEnabled: true,
                alerts: {
                    extremeWeather: true,
                    wind: true,
                    humidity: false
                }
            };
        } catch (error) {
            console.error('❌ Error getting settings:', error);
            return {};
        }
    },

    /**
     * Save analytics snapshot
     */
    saveAnalyticsSnapshot(snapshot) {
        try {
            const snapshots = this.getAnalyticsSnapshots();
            snapshots.push({
                ...snapshot,
                timestamp: new Date().toISOString()
            });

            // Keep only last 100 snapshots
            if (snapshots.length > 100) {
                snapshots.shift();
            }

            localStorage.setItem(
                ENHANCED_STORAGE_KEYS.ANALYTICS_DATA,
                JSON.stringify(snapshots)
            );
            console.log('✅ Analytics snapshot saved');
        } catch (error) {
            console.error('❌ Error saving analytics:', error);
        }
    },

    /**
     * Get analytics snapshots
     */
    getAnalyticsSnapshots() {
        try {
            const snapshots = localStorage.getItem(ENHANCED_STORAGE_KEYS.ANALYTICS_DATA);
            return snapshots ? JSON.parse(snapshots) : [];
        } catch (error) {
            console.error('❌ Error getting analytics:', error);
            return [];
        }
    },

    /**
     * Clear all enhanced data
     */
    clearEnhancedData() {
        try {
            Object.values(ENHANCED_STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            console.log('✅ All enhanced data cleared');
        } catch (error) {
            console.error('❌ Error clearing data:', error);
        }
    },

    /**
     * Get all stored data (for export/backup)
     */
    getAllData() {
        return {
            favorites: this.getFavoriteCities(),
            alerts: this.getAlertHistory(),
            thresholds: this.getAlertThresholds(),
            notification: this.getNotificationSettings(),
            comparison: this.getComparisonData(),
            analytics: this.getAnalyticsSnapshots(),
            searchHistory: this.getSearchHistory(),
            theme: this.getThemePreference()
        };
    },

    /**
     * Export all data as JSON
     */
    exportAllData() {
        const data = this.getAllData();
        return JSON.stringify(data, null, 2);
    },

    /**
     * Export all data as CSV
     */
    exportDataAsCSV() {
        const data = this.getAllData();
        let csv = 'Data Type,Content\n';

        Object.entries(data).forEach(([key, value]) => {
            const content = JSON.stringify(value).substring(0, 100);
            csv += `"${key}","${content}"\n`;
        });

        return csv;
    },

    /**
     * Get storage usage statistics
     */
    getStorageStats() {
        try {
            let totalSize = 0;

            Object.values(ENHANCED_STORAGE_KEYS).forEach(key => {
                const item = localStorage.getItem(key);
                if (item) {
                    totalSize += item.length;
                }
            });

            // Rough estimate of available space (usually 5-10MB)
            const estimatedTotal = 5 * 1024 * 1024; // 5MB
            const used = totalSize;
            const available = Math.max(0, estimatedTotal - used);

            return {
                used: `${(used / 1024).toFixed(2)} KB`,
                available: `${(available / 1024).toFixed(2)} KB`,
                total: `${(estimatedTotal / 1024).toFixed(2)} KB`,
                percentUsed: ((used / estimatedTotal) * 100).toFixed(2) + '%'
            };
        } catch (error) {
            console.error('❌ Error calculating storage:', error);
            return null;
        }
    }
};

console.log('✅ Enhanced storage loaded');