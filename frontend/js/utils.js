/* ============================================
   UTILS.JS - Utility Functions
   ============================================ */

function formatTemperature(celsius) {
    return `${Math.round(celsius)}C`;
}

function formatDate(timestamp, format = 'full') {
    const date = new Date(timestamp * 1000);
    const options = {
        full: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
        date: { weekday: 'short', month: 'short', day: 'numeric' },
        time: { hour: '2-digit', minute: '2-digit' },
        day: { weekday: 'short' }
    };

    return date.toLocaleDateString('en-US', options[format] || options.full);
}

function getCurrentDateTime() {
    return new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatSearchTimestamp(timestamp) {
    return new Date(timestamp).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getWeatherIcon(description, isDaytime = true) {
    const desc = description.toLowerCase().trim();

    if (desc.includes('clear') || desc.includes('sunny')) return isDaytime ? 'Sun' : 'Moon';
    if (desc.includes('cloud')) return 'Cloud';
    if (desc.includes('rain') || desc.includes('drizzle')) return 'Rain';
    if (desc.includes('thunder')) return 'Storm';
    if (desc.includes('snow')) return 'Snow';
    if (desc.includes('wind')) return 'Wind';
    if (desc.includes('mist') || desc.includes('fog')) return 'Fog';

    return isDaytime ? 'Sky' : 'Night';
}

function getWeatherTheme(description, hour = new Date().getHours()) {
    const desc = description.toLowerCase().trim();

    if (hour < 6 || hour >= 20) {
        return 'night';
    }

    if (desc.includes('rain') || desc.includes('drizzle') || desc.includes('thunder')) {
        return 'rainy';
    }

    if (desc.includes('cloud') || desc.includes('overcast') || desc.includes('mist') || desc.includes('fog') || desc.includes('snow')) {
        return 'cloudy';
    }

    return 'sunny';
}

function debounce(func, delay = 300) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

function throttle(func, limit = 300) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function safeJsonParse(jsonString, defaultValue = null) {
    try {
        return JSON.parse(jsonString);
    } catch (error) {
        console.error('JSON Parse Error:', error);
        return defaultValue;
    }
}

function formatWindSpeed(metersPerSecond, unit = 'kmh') {
    const conversions = {
        kmh: (ms) => (ms * 3.6).toFixed(1),
        mph: (ms) => (ms * 2.237).toFixed(1),
        ms: (ms) => ms.toFixed(1)
    };

    const units = {
        kmh: 'km/h',
        mph: 'mph',
        ms: 'm/s'
    };

    return `${conversions[unit](metersPerSecond)} ${units[unit]}`;
}

function formatVisibility(meters) {
    return `${(meters / 1000).toFixed(1)} km`;
}

function normalizeWeatherIconUrl(iconPath) {
    if (!iconPath) {
        return '';
    }

    return iconPath.startsWith('//') ? `https:${iconPath}` : iconPath;
}

console.log('Utils loaded');
