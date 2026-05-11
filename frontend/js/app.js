/* ============================================
   APP.JS - Main Application Logic
   ============================================ */

const app = {
    initialized: false,
    currentWeatherData: null,
    currentForecastData: null,
    currentLocation: null,

    async init() {
        if (this.initialized) {
            return;
        }

        this.initialized = true;
        console.log('Initializing Weather Dashboard...');

        this.checkApiKey();
        this.setupEventListeners();
        this.setupThemeSwitcher();
        this.setupFavoritesUI();
        this.setupAnalyticsUI();
        this.loadSearchHistory();
        await initializeEnhancedFeatures();
        await this.loadLastLocation();

        console.log('App initialized successfully');
    },

    checkApiKey() {
        const hasApiKey = API_KEY && API_KEY !== 'YOUR_API_KEY_HERE';

        if (!hasApiKey) {
            console.warn('Please configure your WeatherAPI key in js/api.js');
            DOM.showAlert(
                'API key not configured: add your WeatherAPI key in js/api.js',
                'warning',
                0
            );
        }
    },

    setupEventListeners() {
        const { searchInput, searchBtn, geolocationBtn, clearHistoryBtn, emptyStateGeoBtn } = DOM.elements;

        searchBtn?.addEventListener('click', () => this.handleSearch());

        searchInput?.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                this.handleSearch();
            }
        });

        const handleSearchInput = debounce(() => {
            const query = searchInput?.value.trim() || '';
            if (query.length >= 2) {
                this.getSuggestions(query);
            } else {
                DOM.hideSearchSuggestions();
            }
        }, 300);

        searchInput?.addEventListener('input', handleSearchInput);

        document.addEventListener('click', (event) => {
            if (!event.target.closest('.search-section')) {
                DOM.hideSearchSuggestions();
            }
        });

        geolocationBtn?.addEventListener('click', () => this.handleGeolocation());
        emptyStateGeoBtn?.addEventListener('click', () => this.handleGeolocation());
        clearHistoryBtn?.addEventListener('click', () => this.clearSearchHistory());

        console.log('Event listeners set up');
    },

    async handleSearch() {
        const query = DOM.elements.searchInput?.value.trim() || '';

        if (!query) {
            DOM.showAlert('Please enter a city name', 'warning');
            return;
        }

        const [city, ...countryParts] = query.split(',');
        const country = countryParts.join(',').trim();
        await this.searchWeather(city.trim(), country);
    },

    async searchWeather(city, country = '') {
        try {
            DOM.showSpinner();
            DOM.clearSearchInput();

            if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
                throw new Error('API key not configured. Please add your WeatherAPI key to js/api.js');
            }

            const weatherData = await WeatherAPI.getCompleteWeatherData(city, country);
            this.setCurrentState(
                weatherData.current,
                weatherData.forecast.list,
                {
                    city: weatherData.current.name,
                    country: weatherData.current.sys.country || country
                }
            );

            Storage.saveSearchHistory(this.currentLocation);
            Storage.saveLastLocation(this.currentLocation);

            DOM.renderCurrentWeather(this.currentWeatherData);
            DOM.renderForecast(this.currentForecastData);
            DOM.renderInsights(this.currentWeatherData, this.currentForecastData);

            this.loadSearchHistory();
            DOM.showAlert(`Weather for ${this.currentWeatherData.name} loaded successfully`, 'success');
        } catch (error) {
            console.error('Search error:', error);
            DOM.hideSpinner();
            DOM.showAlert(error.message || 'Failed to fetch weather data', 'error', 5000);
        }
    },

    async handleGeolocation() {
        try {
            const btn = DOM.elements.geolocationBtn;
            DOM.setButtonLoading(btn, true);
            DOM.showSpinner();

            const position = await Geolocation.getCurrentPosition();
            const weatherData = await WeatherAPI.getWeatherByCoordinates(
                position.latitude,
                position.longitude
            );
            const forecast = await WeatherAPI.getForecast(
                position.latitude,
                position.longitude
            );

            let cityInfo;
            try {
                cityInfo = await Geolocation.getCityFromCoordinates(
                    position.latitude,
                    position.longitude
                );
            } catch (error) {
                cityInfo = {
                    city: weatherData.name,
                    country: weatherData.sys.country || ''
                };
            }

            this.setCurrentState(weatherData, forecast.list, cityInfo);

            Storage.saveSearchHistory(this.currentLocation);
            Storage.saveLastLocation(this.currentLocation);

            DOM.renderCurrentWeather(this.currentWeatherData);
            DOM.renderForecast(this.currentForecastData);
            DOM.renderInsights(this.currentWeatherData, this.currentForecastData);

            this.loadSearchHistory();
            DOM.showAlert(`Location detected: ${this.currentWeatherData.name}`, 'success');
        } catch (error) {
            console.error('Geolocation error:', error);
            DOM.showAlert(error.message || 'Failed to get your location', 'error', 5000);
            DOM.showEmptyState();
        } finally {
            DOM.setButtonLoading(DOM.elements.geolocationBtn, false);
            DOM.hideSpinner();
        }
    },

    setCurrentState(weatherData, forecastList, location) {
        this.currentWeatherData = weatherData;
        this.currentForecastData = forecastList;
        this.currentLocation = {
            city: location.city,
            country: location.country || ''
        };
    },

    async getSuggestions(query) {
        try {
            const suggestions = await WeatherAPI.getCitySuggestions(query);
            DOM.showSearchSuggestions(suggestions);
        } catch (error) {
            console.error('Suggestions error:', error);
            DOM.hideSearchSuggestions();
        }
    },

    loadSearchHistory() {
        DOM.renderSearchHistory(Storage.getSearchHistory());
    },

    clearSearchHistory() {
        if (confirm('Are you sure you want to clear your search history?')) {
            Storage.clearSearchHistory();
            this.loadSearchHistory();
            DOM.showAlert('Search history cleared', 'success');
        }
    },

    async loadLastLocation() {
        try {
            const lastLocation = Storage.getLastLocation();

            if (lastLocation?.city) {
                await this.searchWeather(lastLocation.city, lastLocation.country || '');
            } else {
                DOM.showEmptyState();
            }
        } catch (error) {
            console.error('Error loading last location:', error);
            DOM.showEmptyState();
        }
    },

    setupFavoritesUI() {
        const favoritesBtn = document.getElementById('favoritesBtn');
        const modal = document.getElementById('favoritesModal');
        const closeBtn = modal?.querySelector('.close-btn');
        const addFavoriteBtn = document.getElementById('addFavoriteBtn');

        favoritesBtn?.addEventListener('click', () => {
            if (typeof ComparisonManager === 'undefined') {
                return;
            }

            this.renderFavorites(ComparisonManager.getFavorites());
            modal.style.display = 'flex';
        });

        closeBtn?.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        addFavoriteBtn?.addEventListener('click', async () => {
            if (typeof ComparisonManager === 'undefined') {
                return;
            }

            const defaultValue = this.currentLocation
                ? `${this.currentLocation.city}${this.currentLocation.country ? ', ' + this.currentLocation.country : ''}`
                : '';
            const input = window.prompt('Enter a city to add to favorites', defaultValue);

            if (!input) {
                return;
            }

            const [city, ...countryParts] = input.split(',');
            const country = countryParts.join(',').trim();

            try {
                await ComparisonManager.addFavorite(city.trim(), country);
                this.renderFavorites(ComparisonManager.getFavorites());
                DOM.showAlert('Favorite city added', 'success');
            } catch (error) {
                DOM.showAlert(error.message || 'Unable to add favorite city', 'error', 5000);
            }
        });

        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    },

    renderFavorites(favorites) {
        const list = document.getElementById('favoritesList');
        if (!list) {
            return;
        }

        list.innerHTML = '';

        if (!favorites.length) {
            const empty = document.createElement('p');
            empty.className = 'favorites-empty';
            empty.textContent = 'No favorite cities yet.';
            list.appendChild(empty);
            return;
        }

        favorites.forEach((favorite) => {
            const item = document.createElement('div');
            item.className = 'favorite-item';

            const cityButton = document.createElement('button');
            cityButton.type = 'button';
            cityButton.className = 'favorite-city-btn';
            cityButton.textContent = `${favorite.city}${favorite.country ? ', ' + favorite.country : ''}`;
            cityButton.addEventListener('click', async () => {
                document.getElementById('favoritesModal').style.display = 'none';
                await this.searchWeather(favorite.city, favorite.country || '');
            });

            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'favorite-remove-btn';
            removeButton.textContent = 'Remove';
            removeButton.addEventListener('click', () => {
                ComparisonManager.removeFavorite(favorite.id);
                this.renderFavorites(ComparisonManager.getFavorites());
            });

            item.append(cityButton, removeButton);
            list.appendChild(item);
        });
    },

    setupThemeSwitcher() {
        document.getElementById('themeLightBtn')?.addEventListener('click', () => {
            ThemeManager?.switchTheme('light');
        });

        document.getElementById('themeDarkBtn')?.addEventListener('click', () => {
            ThemeManager?.switchTheme('dark');
        });

        document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
            ThemeManager?.switchTheme('auto');
        });

        window.addEventListener('themechange', () => this.syncThemeButtons());
    },

    syncThemeButtons() {
        const activeTheme = ThemeManager?.getCurrentTheme?.() || 'auto';
        const buttonState = {
            themeLightBtn: activeTheme === 'light',
            themeDarkBtn: activeTheme === 'dark',
            themeToggleBtn: activeTheme === 'auto'
        };

        Object.entries(buttonState).forEach(([id, isActive]) => {
            document.getElementById(id)?.classList.toggle('active', isActive);
        });
    },

    setupAnalyticsUI() {
        const analyticsBtn = document.getElementById('analyticsBtn');
        const analyticsPanel = document.getElementById('analyticsPanel');

        analyticsBtn?.addEventListener('click', () => {
            if (typeof AnalyticsManager === 'undefined' || !analyticsPanel) {
                return;
            }

            const report = AnalyticsManager.getPerformanceReport();
            const insights = AnalyticsManager.getUserInsights();
            const analyticsReport = document.getElementById('analyticsReport');

            if (analyticsReport) {
                analyticsReport.innerHTML = `
                    <h4>Performance Report</h4>
                    <ul>
                        <li>Page Load: ${report.pageLoadTime}</li>
                        <li>FCP: ${report.firstContentfulPaint}</li>
                        <li>LCP: ${report.largestContentfulPaint}</li>
                        <li>API Calls: ${report.apiMetrics.totalCalls}</li>
                        <li>Avg API Time: ${report.apiMetrics.avgDuration}</li>
                    </ul>
                    <h4>User Insights</h4>
                    <ul>
                        <li>Session Duration: ${insights.sessionDuration}</li>
                        <li>Total Interactions: ${insights.totalInteractions}</li>
                        <li>API Success Rate: ${insights.apiSuccess}</li>
                    </ul>
                `;
            }

            const shouldShow = analyticsPanel.style.display === 'none' || analyticsPanel.style.display === '';
            analyticsPanel.style.display = shouldShow ? 'block' : 'none';
            analyticsBtn.classList.toggle('active', shouldShow);
        });
    }
};

async function initializeEnhancedFeatures() {
    try {
        console.log('Initializing enhanced features...');

        if (typeof CacheManager !== 'undefined') {
            await CacheManager.init();
        }

        if (typeof AnalyticsManager !== 'undefined') {
            AnalyticsManager.init();
        }

        if (typeof ThemeManager !== 'undefined') {
            ThemeManager.init();
            app.syncThemeButtons();
        }

        if (typeof NotificationManager !== 'undefined') {
            await NotificationManager.requestPermission();
        }

        if (typeof ComparisonManager !== 'undefined') {
            ComparisonManager.loadFavorites();
        }

        console.log('All enhanced features initialized');
    } catch (error) {
        console.error('Error initializing features:', error);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app.init().catch((error) => {
            console.error('App initialization failed:', error);
        });
    });
} else {
    app.init().catch((error) => {
        console.error('App initialization failed:', error);
    });
}

console.log('App loaded');
