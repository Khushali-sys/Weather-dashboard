/* ============================================
   NOTIFICATIONS.JS - Weather Alerts System
   ============================================ */

const ALERT_THRESHOLDS = {
    TEMP_HIGH: 35,
    TEMP_LOW: 0,
    WIND_SPEED: 50,
    HUMIDITY_HIGH: 90,
    HUMIDITY_LOW: 20,
    VISIBILITY_LOW: 1000
};

const ALERT_TYPES = {
    EXTREME_HEAT: 'extreme_heat',
    EXTREME_COLD: 'extreme_cold',
    SEVERE_WIND: 'severe_wind',
    HIGH_HUMIDITY: 'high_humidity',
    LOW_VISIBILITY: 'low_visibility',
    THUNDERSTORM: 'thunderstorm',
    HEAVY_RAIN: 'heavy_rain'
};

const NotificationManager = {
    alerts: [],
    soundEnabled: true,
    notificationEnabled: false,
    thresholds: ALERT_THRESHOLDS,
    audioContext: null,

    async requestPermission() {
        try {
            if (!('Notification' in window)) {
                return false;
            }

            if (Notification.permission === 'granted') {
                this.notificationEnabled = true;
                return true;
            }

            if (Notification.permission !== 'denied') {
                const permission = await Notification.requestPermission();
                this.notificationEnabled = permission === 'granted';
                return this.notificationEnabled;
            }

            return false;
        } catch (error) {
            console.error('Permission error:', error);
            return false;
        }
    },

    showNotification(title, options = {}) {
        try {
            if (!this.notificationEnabled) return;

            const notification = new Notification(title, {
                tag: 'weather-alert',
                requireInteraction: true,
                ...options
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };

            return notification;
        } catch (error) {
            console.error('Notification error:', error);
        }
    },

    playSound(type = 'beep') {
        try {
            if (!this.soundEnabled) return;

            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            const ctx = this.audioContext;
            const now = ctx.currentTime;
            const sounds = {
                beep: { freq: 1000, duration: 0.2 },
                alert: { freq: 800, duration: 0.3 },
                warning: { freq: 600, duration: 0.5 },
                critical: { freq: 400, duration: 0.7 }
            };
            const sound = sounds[type] || sounds.beep;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.frequency.value = sound.freq;
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + sound.duration);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + sound.duration);
        } catch (error) {
            console.error('Sound error:', error);
        }
    },

    checkWeatherAlerts(weatherData) {
        try {
            const { main, weather, wind, visibility } = weatherData;
            const newAlerts = [];

            if (main.temp >= this.thresholds.TEMP_HIGH) {
                newAlerts.push({
                    type: ALERT_TYPES.EXTREME_HEAT,
                    severity: 'critical',
                    title: 'Extreme heat warning',
                    message: `Temperature is ${Math.round(main.temp)}C. Stay hydrated.`
                });
            }

            if (main.temp <= this.thresholds.TEMP_LOW) {
                newAlerts.push({
                    type: ALERT_TYPES.EXTREME_COLD,
                    severity: 'critical',
                    title: 'Extreme cold warning',
                    message: `Temperature dropped to ${Math.round(main.temp)}C. Dress warmly.`
                });
            }

            if (wind.speed * 3.6 >= this.thresholds.WIND_SPEED) {
                newAlerts.push({
                    type: ALERT_TYPES.SEVERE_WIND,
                    severity: 'warning',
                    title: 'High wind warning',
                    message: `Wind speed is ${Math.round(wind.speed * 3.6)} km/h.`
                });
            }

            if (main.humidity >= this.thresholds.HUMIDITY_HIGH) {
                newAlerts.push({
                    type: ALERT_TYPES.HIGH_HUMIDITY,
                    severity: 'info',
                    title: 'High humidity',
                    message: `Humidity is ${main.humidity}%.`
                });
            }

            if (visibility <= this.thresholds.VISIBILITY_LOW) {
                newAlerts.push({
                    type: ALERT_TYPES.LOW_VISIBILITY,
                    severity: 'warning',
                    title: 'Low visibility',
                    message: `Visibility is ${(visibility / 1000).toFixed(1)} km.`
                });
            }

            const condition = weather[0].main.toLowerCase();

            if (condition.includes('thunderstorm')) {
                newAlerts.push({
                    type: ALERT_TYPES.THUNDERSTORM,
                    severity: 'critical',
                    title: 'Thunderstorm alert',
                    message: 'Thunderstorm conditions detected. Avoid outdoor activities.'
                });
            }

            if (condition.includes('rain') && main.humidity > 85) {
                newAlerts.push({
                    type: ALERT_TYPES.HEAVY_RAIN,
                    severity: 'warning',
                    title: 'Heavy rain alert',
                    message: 'Heavy rainfall conditions detected.'
                });
            }

            if (newAlerts.length > 0) {
                this.triggerAlerts(newAlerts);
            }

            return newAlerts;
        } catch (error) {
            console.error('Alert check error:', error);
            return [];
        }
    },

    triggerAlerts(alerts) {
        alerts.forEach((alert) => {
            this.addAlert(alert);
            const soundMap = { critical: 'critical', warning: 'warning', info: 'beep' };

            this.showNotification(alert.title, {
                body: alert.message,
                tag: alert.type
            });

            this.playSound(soundMap[alert.severity]);
        });
    },

    addAlert(alert) {
        const alertWithTime = {
            ...alert,
            id: Date.now() + Math.random(),
            timestamp: new Date().toLocaleTimeString(),
            snoozedUntil: null
        };

        this.alerts.push(alertWithTime);
        if (this.alerts.length > 50) {
            this.alerts.shift();
        }

        (EnhancedStorage || Storage).saveAlertHistory(this.alerts);
        return alertWithTime;
    },

    getAlerts() {
        return this.alerts;
    },

    clearAlerts() {
        this.alerts = [];
        (EnhancedStorage || Storage).clearAlertHistory();
    },

    snoozeAlert(alertId, minutes = 30) {
        const alert = this.alerts.find((item) => item.id === alertId);
        if (alert) {
            alert.snoozedUntil = new Date(Date.now() + minutes * 60 * 1000);
        }
    },

    setThreshold(type, value) {
        if (type in this.thresholds) {
            this.thresholds[type] = value;
            (EnhancedStorage || Storage).saveAlertThresholds(this.thresholds);
        }
    },

    toggleSound(enabled) {
        this.soundEnabled = enabled;
    },

    getStats() {
        const grouped = this.alerts.reduce((acc, alert) => {
            acc[alert.severity] = (acc[alert.severity] || 0) + 1;
            return acc;
        }, {});

        return {
            total: this.alerts.length,
            bySeverity: grouped,
            latestAlert: this.alerts[this.alerts.length - 1] || null
        };
    },

    exportAlerts(format = 'json') {
        return format === 'json' ? JSON.stringify(this.alerts, null, 2) : this.alertsToCSV();
    },

    alertsToCSV() {
        const headers = ['ID', 'Type', 'Severity', 'Title', 'Message', 'Timestamp'];
        const rows = this.alerts.map((alert) => [
            alert.id,
            alert.type,
            alert.severity,
            alert.title,
            alert.message,
            alert.timestamp
        ]);

        return [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(','))
            .join('\n');
    }
};

console.log('Notifications manager loaded');
