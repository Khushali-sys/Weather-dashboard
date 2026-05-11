/* ============================================
   DOM.JS - DOM Manipulation & Rendering
   ============================================ */

const DOM = {
    elements: {
        backgroundGradient: document.getElementById('backgroundGradient'),
        searchInput: document.getElementById('searchInput'),
        searchBtn: document.getElementById('searchBtn'),
        geolocationBtn: document.getElementById('geolocationBtn'),
        searchSuggestions: document.getElementById('searchSuggestions'),
        spinnerContainer: document.getElementById('spinnerContainer'),
        alertContainer: document.getElementById('alertContainer'),
        currentWeather: document.getElementById('currentWeather'),
        forecastSection: document.getElementById('forecastSection'),
        forecastContainer: document.getElementById('forecastContainer'),
        historySection: document.getElementById('historySection'),
        historyContainer: document.getElementById('historyContainer'),
        clearHistoryBtn: document.getElementById('clearHistoryBtn'),
        emptyState: document.getElementById('emptyState'),
        emptyStateGeoBtn: document.getElementById('emptyStateGeoBtn'),
        cityName: document.getElementById('cityName'),
        dateTime: document.getElementById('dateTime'),
        weatherIconLarge: document.getElementById('weatherIconLarge'),
        weatherIconImage: document.getElementById('weatherIconImage'),
        weatherSummary: document.getElementById('weatherSummary'),
        temperature: document.getElementById('temperature'),
        weatherDescription: document.getElementById('weatherDescription'),
        humidity: document.getElementById('humidity'),
        windSpeed: document.getElementById('windSpeed'),
        pressure: document.getElementById('pressure'),
        visibility: document.getElementById('visibility'),
        feelsLike: document.getElementById('feelsLike')
    },

    showSpinner() {
        this.elements.spinnerContainer.style.display = 'flex';
        this.elements.currentWeather.style.display = 'none';
        this.elements.forecastSection.style.display = 'none';
        this.elements.emptyState.style.display = 'none';
        document.getElementById('insightsPanel')?.style.setProperty('display', 'none');
    },

    hideSpinner() {
        this.elements.spinnerContainer.style.display = 'none';
    },

    showAlert(message, type = 'success', duration = 4000) {
        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.textContent = message;
        alert.setAttribute('role', 'alert');
        this.elements.alertContainer.appendChild(alert);

        if (duration > 0) {
            setTimeout(() => {
                alert.classList.add('removing');
                setTimeout(() => alert.remove(), 400);
            }, duration);
        }

        return alert;
    },

    showEmptyState() {
        this.elements.emptyState.style.display = 'flex';
        this.elements.currentWeather.style.display = 'none';
        this.elements.forecastSection.style.display = 'none';
        document.getElementById('insightsPanel')?.style.setProperty('display', 'none');
        this.hideSpinner();
    },

    renderCurrentWeather(data) {
        const { main, weather, wind, visibility, name, sys } = data;
        const currentHour = new Date().getHours();
        const weatherTheme = getWeatherTheme(weather[0].main, currentHour);
        const description = capitalize(weather[0].description);
        const gradients = {
            sunny: 'linear-gradient(135deg, #fff7ed 0%, #fdba74 38%, #f97316 100%)',
            cloudy: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 45%, #475569 100%)',
            rainy: 'linear-gradient(135deg, #082f49 0%, #1d4ed8 45%, #0f172a 100%)',
            night: 'linear-gradient(135deg, #020617 0%, #0f172a 45%, #1e3a8a 100%)'
        };

        document.body.classList.remove('weather-sunny', 'weather-cloudy', 'weather-rainy', 'weather-night');
        document.body.classList.add(`weather-${weatherTheme}`);
        document.documentElement.style.setProperty('--weather-gradient', gradients[weatherTheme]);
        this.elements.backgroundGradient.style.background = gradients[weatherTheme];

        this.elements.cityName.textContent = `${name}${sys.country ? `, ${sys.country}` : ''}`;
        this.elements.dateTime.textContent = getCurrentDateTime();
        this.elements.weatherSummary.textContent = `${description} and ${formatWindSpeed(wind.speed)} winds`;

        const isDaytime = currentHour >= 6 && currentHour < 20;
        this.elements.weatherIconLarge.textContent = getWeatherIcon(weather[0].main, isDaytime);

        const iconUrl = normalizeWeatherIconUrl(weather[0].icon);
        if (iconUrl) {
            this.elements.weatherIconImage.src = iconUrl;
            this.elements.weatherIconImage.style.display = 'block';
            this.elements.weatherIconLarge.style.display = 'none';
        } else {
            this.elements.weatherIconImage.removeAttribute('src');
            this.elements.weatherIconImage.style.display = 'none';
            this.elements.weatherIconLarge.style.display = 'block';
        }

        this.elements.temperature.textContent = formatTemperature(main.temp);
        this.elements.weatherDescription.textContent = description;
        this.elements.humidity.textContent = `${main.humidity}%`;
        this.elements.windSpeed.textContent = formatWindSpeed(wind.speed);
        this.elements.pressure.textContent = `${main.pressure} hPa`;
        this.elements.visibility.textContent = formatVisibility(visibility);
        this.elements.feelsLike.textContent = formatTemperature(main.feels_like);

        this.elements.currentWeather.style.display = 'block';
        this.elements.forecastSection.style.display = 'block';
        this.elements.emptyState.style.display = 'none';
        this.hideSpinner();

        if (typeof NotificationManager !== 'undefined') {
            const alerts = NotificationManager.checkWeatherAlerts(data);
            if (alerts.length > 0) {
                this.showAlert(`${alerts.length} weather alert(s) detected`, 'warning', 6000);
            }
        }
    },

    renderForecast(forecastData) {
        this.elements.forecastContainer.innerHTML = '';

        forecastData.forEach((forecast) => {
            const date = new Date(forecast.dt * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const iconUrl = normalizeWeatherIconUrl(forecast.weather[0].icon);
            const fallbackIcon = getWeatherIcon(forecast.weather[0].main, true);

            const card = document.createElement('article');
            card.className = 'forecast-card stagger-item';
            card.innerHTML = `
                <div class="forecast-date">${dateStr}</div>
                <div class="forecast-day">${dayName}</div>
                <div class="forecast-icon-wrap">
                    ${iconUrl ? `<img class="forecast-icon-image" src="${iconUrl}" alt="${forecast.weather[0].description}">` : `<div class="forecast-icon">${fallbackIcon}</div>`}
                </div>
                <div class="forecast-temp">
                    <span class="forecast-temp-high">${formatTemperature(forecast.main.temp_max)}</span>
                    <span class="forecast-temp-low">${formatTemperature(forecast.main.temp_min)}</span>
                </div>
                <div class="forecast-condition">${capitalize(forecast.weather[0].description)}</div>
            `;

            this.elements.forecastContainer.appendChild(card);
        });
    },

    renderSearchHistory(history) {
        if (!history.length) {
            this.elements.historySection.style.display = 'none';
            return;
        }

        this.elements.historyContainer.innerHTML = '';

        history.forEach((item) => {
            const historyItem = document.createElement('button');
            historyItem.className = 'history-item stagger-item';
            historyItem.type = 'button';
            historyItem.innerHTML = `
                <span class="history-item-icon">City</span>
                <span class="history-item-name">${item.displayName}</span>
                <span class="history-item-time">${formatSearchTimestamp(item.timestamp)}</span>
            `;

            historyItem.addEventListener('click', () => {
                const [city, country] = item.displayName.split(', ');
                app.searchWeather(city, country || '');
            });

            this.elements.historyContainer.appendChild(historyItem);
        });

        this.elements.historySection.style.display = 'block';
    },

    showSearchSuggestions(suggestions) {
        if (!suggestions.length) {
            this.elements.searchSuggestions.classList.remove('active');
            return;
        }

        this.elements.searchSuggestions.innerHTML = '';

        suggestions.forEach((suggestion) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'suggestion-item';
            item.innerHTML = `
                <span class="suggestion-name">${suggestion.city}</span>
                <span class="suggestion-meta">${suggestion.country || ''}</span>
            `;

            item.addEventListener('click', () => {
                this.elements.searchInput.value = suggestion.displayName;
                this.elements.searchSuggestions.classList.remove('active');
                app.searchWeather(suggestion.city, suggestion.country || '');
            });

            this.elements.searchSuggestions.appendChild(item);
        });

        this.elements.searchSuggestions.classList.add('active');
    },

    hideSearchSuggestions() {
        this.elements.searchSuggestions.classList.remove('active');
    },

    setButtonLoading(button, isLoading) {
        if (!button) {
            return;
        }

        button.disabled = isLoading;
        button.style.opacity = isLoading ? '0.6' : '1';
    },

    clearSearchInput() {
        this.elements.searchInput.value = '';
        this.hideSearchSuggestions();
    },

    focusSearchInput() {
        this.elements.searchInput.focus();
    },

    renderInsights(weatherData, forecastData) {
        if (typeof InsightsEngine === 'undefined') {
            return;
        }

        const insights = InsightsEngine.getFullInsight(weatherData, forecastData);
        const panel = document.getElementById('insightsPanel');
        if (!panel) {
            return;
        }

        document.getElementById('insightsSummary').innerHTML = `<p>${insights.summary}</p>`;
        document.getElementById('insightsClothing').innerHTML = `
            <h4>What to Wear</h4>
            <ul>${insights.clothing.map((item) => `<li>${item}</li>`).join('')}</ul>
        `;

        const { recommended, notRecommended, places } = insights.activities;
        document.getElementById('insightsActivities').innerHTML = `
            <h4>Activities</h4>
            <p><strong>Recommended:</strong> ${recommended.length ? recommended.join(', ') : 'None'}</p>
            <p><strong>Avoid if possible:</strong> ${notRecommended.length ? notRecommended.join(', ') : 'None'}</p>
            <p><strong>Fun places to consider:</strong> ${places.length ? places.join(', ') : 'Local scenic or indoor places nearby'}</p>
        `;

        document.getElementById('insightsHealth').innerHTML = `
            <h4>Health Tips</h4>
            <ul>${insights.health.tips.map((tip) => `<li>${tip}</li>`).join('')}</ul>
            <p><strong>Helpful foods:</strong> ${insights.health.foods.join(', ')}</p>
        `;

        panel.style.display = 'block';
    }
};

console.log('DOM utilities loaded');
