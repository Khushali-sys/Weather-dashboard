/* ============================================
   COMPARISON.JS - Multi-City Comparison System
   Features: Favorites, comparison, state management
   ============================================ */

const MAX_FAVORITE_CITIES = 10;

/**
 * Multi-City Comparison Manager
 */
const ComparisonManager = {
    favoriteCities: [],
    currentComparison: [],
    viewMode: 'single', // 'single' or 'comparison'

    /**
     * Add city to favorites
     */
    async addFavorite(city, country = '') {
        try {
            if (this.favoriteCities.length >= MAX_FAVORITE_CITIES) {
                throw new Error(`Maximum ${MAX_FAVORITE_CITIES} favorite cities allowed`);
            }

            const favorite = {
                id: `${city}-${country}`.replace(/\s/g, '-').toLowerCase(),
                city,
                country,
                addedAt: new Date().toISOString(),
                weatherData: null,
                order: this.favoriteCities.length
            };

            // Fetch weather data
            const weather = await WeatherAPI.getCurrentWeather(city, country);
            favorite.weatherData = weather;

            this.favoriteCities.push(favorite);
            (EnhancedStorage || Storage).saveFavoriteCities(this.favoriteCities);

            console.log(`⭐ Added favorite: ${city}`);
            return favorite;
        } catch (error) {
            console.error('❌ Error adding favorite:', error);
            throw error;
        }
    },

    /**
     * Remove city from favorites
     */
    removeFavorite(cityId) {
        const index = this.favoriteCities.findIndex(c => c.id === cityId);
        if (index > -1) {
            const removed = this.favoriteCities.splice(index, 1)[0];
            (EnhancedStorage || Storage).saveFavoriteCities(this.favoriteCities);
            console.log(`❌ Removed favorite: ${removed.city}`);
            return true;
        }
        return false;
    },

    /**
     * Get all favorites
     */
    getFavorites() {
        return this.favoriteCities;
    },

    /**
     * Check if city is favorite
     */
    isFavorite(city, country = '') {
        const id = `${city}-${country}`.replace(/\s/g, '-').toLowerCase();
        return this.favoriteCities.some(c => c.id === id);
    },

    /**
     * Update favorite city data
     */
    async updateFavorite(cityId) {
        try {
            const favorite = this.favoriteCities.find(c => c.id === cityId);
            if (!favorite) throw new Error('City not found');

            const weather = await WeatherAPI.getCurrentWeather(favorite.city, favorite.country);
            favorite.weatherData = weather;
            favorite.updatedAt = new Date().toISOString();

            (EnhancedStorage || Storage).saveFavoriteCities(this.favoriteCities);
            console.log(`🔄 Updated favorite: ${favorite.city}`);
            return favorite;
        } catch (error) {
            console.error('❌ Update error:', error);
            throw error;
        }
    },

    /**
     * Update all favorites
     */
    async updateAllFavorites() {
        try {
            const updates = this.favoriteCities.map(fav => this.updateFavorite(fav.id));
            await Promise.all(updates);
            console.log(`✅ Updated ${this.favoriteCities.length} favorites`);
        } catch (error) {
            console.error('❌ Bulk update error:', error);
        }
    },

    /**
     * Reorder favorites (drag & drop)
     */
    reorderFavorites(fromIndex, toIndex) {
        if (fromIndex < 0 || fromIndex >= this.favoriteCities.length ||
            toIndex < 0 || toIndex >= this.favoriteCities.length) {
            return false;
        }

        const [removed] = this.favoriteCities.splice(fromIndex, 1);
        this.favoriteCities.splice(toIndex, 0, removed);

        // Update order
        this.favoriteCities.forEach((city, index) => {
            city.order = index;
        });

        (EnhancedStorage || Storage).saveFavoriteCities(this.favoriteCities);
        console.log(`🔀 Reordered favorites`);
        return true;
    },

    /**
     * Set up comparison between cities
     */
    setupComparison(cityIds) {
        this.currentComparison = this.favoriteCities.filter(c => 
            cityIds.includes(c.id)
        );

        if (this.currentComparison.length === 0) {
            throw new Error('No valid cities selected for comparison');
        }

        this.viewMode = 'comparison';
        console.log(`📊 Comparison set up for ${this.currentComparison.length} cities`);
        return this.currentComparison;
    },

    /**
     * Get comparison data formatted
     */
    getComparisonData() {
        return this.currentComparison.map(city => {
            const w = city.weatherData;
            return {
                id: city.id,
                city: city.city,
                country: city.country,
                temp: Math.round(w.main.temp),
                feelsLike: Math.round(w.main.feels_like),
                tempMin: Math.round(w.main.temp_min),
                tempMax: Math.round(w.main.temp_max),
                humidity: w.main.humidity,
                windSpeed: Math.round(w.wind.speed * 3.6),
                pressure: w.main.pressure,
                visibility: w.visibility / 1000,
                condition: w.weather[0].main,
                description: w.weather[0].description,
                icon: getWeatherIcon(w.weather[0].main)
            };
        });
    },

    /**
     * Get temperature differences in comparison
     */
    getTemperatureDifferences() {
        const data = this.getComparisonData();
        if (data.length < 2) return [];

        const baseTempRef = data[0].temp;
        return data.map((city, index) => ({
            ...city,
            tempDiff: city.temp - baseTempRef,
            isBase: index === 0,
            status: city.temp > baseTempRef ? 'hotter' : city.temp < baseTempRef ? 'colder' : 'same'
        }));
    },

    /**
     * Find coldest and hottest city
     */
    getExtremeTemperatures() {
        const data = this.getComparisonData();
        if (data.length === 0) return null;

        const temps = data.map((c, i) => ({ ...c, index: i }));
        const hottest = temps.reduce((max, c) => c.temp > max.temp ? c : max);
        const coldest = temps.reduce((min, c) => c.temp < min.temp ? c : min);

        return { hottest, coldest };
    },

    /**
     * Export comparison as JSON
     */
    exportComparison(format = 'json') {
        const data = this.getComparisonData();
        
        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {
            return this.comparisonToCSV(data);
        }
    },

    /**
     * Convert comparison to CSV
     */
    comparisonToCSV(data) {
        const headers = ['City', 'Country', 'Temperature (°C)', 'Feels Like', 'Humidity (%)', 
                        'Wind Speed (km/h)', 'Condition'];
        
        const rows = data.map(c => [
            c.city,
            c.country || 'N/A',
            c.temp,
            c.feelsLike,
            c.humidity,
            c.windSpeed,
            c.condition
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        return csv;
    },

    /**
     * Switch to single city view
     */
    switchToSingleView(cityId) {
        this.viewMode = 'single';
        const city = this.favoriteCities.find(c => c.id === cityId);
        return city;
    },

    /**
     * Get all weather data for analysis
     */
    getAllWeatherData() {
        return this.favoriteCities.map(c => ({
            city: c.city,
            weather: c.weatherData
        }));
    },

    /**
     * Find best weather (for planning activities)
     */
    findBestWeather() {
        const data = this.getComparisonData();
        if (data.length === 0) return null;

        // Score based on temperature (20-25°C is ideal), low wind, low humidity
        const scored = data.map(city => ({
            ...city,
            score: this.calculateWeatherScore(city)
        }));

        scored.sort((a, b) => b.score - a.score);
        return scored[0];
    },

    /**
     * Calculate weather score (0-100)
     */
    calculateWeatherScore(city) {
        const tempScore = 100 - Math.abs(city.temp - 22) * 2; // 22°C is ideal
        const windScore = Math.max(0, 100 - city.windSpeed * 2);
        const humidityScore = 100 - Math.abs(city.humidity - 50);
        const conditionScore = city.condition.toLowerCase().includes('clear') ? 100 : 70;

        return (tempScore + windScore + humidityScore + conditionScore) / 4;
    },

    /**
     * Get statistics across all favorite cities
     */
    getStatistics() {
        const data = this.getComparisonData();
        if (data.length === 0) return null;

        const temps = data.map(c => c.temp);
        const humidity = data.map(c => c.humidity);
        const windSpeeds = data.map(c => c.windSpeed);

        const avg = arr => arr.reduce((a, b) => a + b) / arr.length;
        const max = arr => Math.max(...arr);
        const min = arr => Math.min(...arr);

        return {
            temperature: {
                avg: avg(temps).toFixed(1),
                max: max(temps),
                min: min(temps),
                range: max(temps) - min(temps)
            },
            humidity: {
                avg: avg(humidity).toFixed(0),
                max: max(humidity),
                min: min(humidity)
            },
            windSpeed: {
                avg: avg(windSpeeds).toFixed(1),
                max: max(windSpeeds),
                min: min(windSpeeds)
            }
        };
    },

    /**
     * Load favorites from storage
     */
    loadFavorites() {
        const saved = (EnhancedStorage || Storage).getFavoriteCities();
        if (saved && saved.length > 0) {
            this.favoriteCities = saved;
            console.log(`✅ Loaded ${saved.length} favorite cities`);
        }
        return this.favoriteCities;
    },

    /**
     * Clear all favorites
     */
    clearFavorites() {
        this.favoriteCities = [];
        this.currentComparison = [];
        (EnhancedStorage || Storage).clearFavoriteCities();
        console.log('🗑️  All favorites cleared');
    }
};

console.log('✅ Comparison manager loaded');
