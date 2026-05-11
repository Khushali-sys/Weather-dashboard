/* ============================================
   GEOLOCATION.JS - Browser Geolocation Handler
   ============================================ */

/**
 * Geolocation utility object
 */
const Geolocation = {
    /**
     * Check if geolocation is supported
     * @returns {boolean} True if supported
     */
    isSupported() {
        return 'geolocation' in navigator;
    },

    /**
     * Get user's current position
     * @returns {Promise<object>} Position object with latitude and longitude
     */
    async getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!this.isSupported()) {
                reject(new Error('Geolocation is not supported by this browser'));
                return;
            }

            const options = {
                timeout: 10000,
                maximumAge: 600000, // Cache position for 10 minutes
                enableHighAccuracy: false // Set to false for better performance
            };

            navigator.geolocation.getCurrentPosition(
                position => {
                    const { latitude, longitude } = position.coords;
                    console.log('✅ Location detected:', { latitude, longitude });
                    resolve({ latitude, longitude });
                },
                error => {
                    console.error('❌ Geolocation error:', error);
                    
                    let errorMessage = 'Unable to get your location';
                    
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Location permission denied. Please enable location access.';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Location information is unavailable.';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'The request to get user location timed out.';
                            break;
                    }
                    
                    reject(new Error(errorMessage));
                },
                options
            );
        });
    },

    /**
     * Watch user's position (continuous tracking)
     * @param {function} callback - Callback function for position updates
     * @returns {number} Watch ID (use to clear watch)
     */
    watchPosition(callback) {
        if (!this.isSupported()) {
            console.error('❌ Geolocation is not supported');
            return null;
        }

        const options = {
            timeout: 10000,
            maximumAge: 300000, // Cache for 5 minutes
            enableHighAccuracy: false
        };

        return navigator.geolocation.watchPosition(
            position => {
                const { latitude, longitude } = position.coords;
                callback({ latitude, longitude });
            },
            error => {
                console.error('❌ Watch position error:', error);
                callback(null, error);
            },
            options
        );
    },

    /**
     * Clear watch position
     * @param {number} watchId - Watch ID from watchPosition
     */
    clearWatch(watchId) {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            console.log('✅ Watch position cleared');
        }
    },

    /**
     * Get city name from coordinates using reverse geocoding
     * @param {number} latitude - Latitude
     * @param {number} longitude - Longitude
     * @returns {Promise<object>} City information
     */
    async getCityFromCoordinates(latitude, longitude) {
        try {
            // Using Nominatim for reverse geocoding (free, no API key required)
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;

            console.log('📡 Fetching city from coordinates...');

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Reverse geocoding error: ${response.status}`);
            }

            const data = await response.json();

            const city = data.address?.city || 
                        data.address?.town || 
                        data.address?.village ||
                        data.address?.county ||
                        'Unknown City';

            const country = data.address?.country || 'Unknown';

            console.log('✅ City from coordinates:', { city, country });

            return { city, country };
        } catch (error) {
            console.error('❌ Error getting city from coordinates:', error);
            throw error;
        }
    }
};

console.log('✅ Geolocation loaded');