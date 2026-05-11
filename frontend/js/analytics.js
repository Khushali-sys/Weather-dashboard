/* ============================================
   ANALYTICS.JS - Analytics & Performance Tracking
   Features: User behavior, performance metrics, insights
   ============================================ */

/**
 * Analytics Manager
 * Tracks user behavior and performance metrics
 */
const AnalyticsManager = {
    sessionId: Date.now().toString(),
    initialized: false,
    events: [],
    performanceMetrics: {
        pageLoadTime: 0,
        firstContentfulPaint: 0,
        largestContentfulPaint: 0,
        cumulativeLayoutShift: 0,
        apiCallDurations: [],
        cacheStats: []
    },

    /**
     * Initialize analytics
     */
    init() {
        if (this.initialized) {
            return;
        }

        this.initialized = true;
        this.trackPageLoad();
        this.trackWebVitals();
        this.trackUserBehavior();
        console.log(`✅ Analytics initialized (Session: ${this.sessionId})`);
    },

    /**
     * Track page load performance
     */
    trackPageLoad() {
        try {
            if (window.performance && window.performance.timing) {
                const timing = window.performance.timing;
                const loadTime = timing.loadEventEnd - timing.navigationStart;
                const domReadyTime = timing.domContentLoadedEventEnd - timing.navigationStart;
                const firstPaint = timing.responseStart - timing.navigationStart;

                this.performanceMetrics.pageLoadTime = loadTime;

                this.logEvent('page_load', {
                    loadTime,
                    domReadyTime,
                    firstPaint
                });

                console.log(`📊 Page Load Time: ${loadTime}ms`);
            }
        } catch (error) {
            console.error('❌ Performance tracking error:', error);
        }
    },

    /**
     * Track Web Vitals
     */
    trackWebVitals() {
        try {
            // Largest Contentful Paint
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.name === 'largest-contentful-paint') {
                        this.performanceMetrics.largestContentfulPaint = entry.startTime;
                    } else if (entry.name === 'first-contentful-paint') {
                        this.performanceMetrics.firstContentfulPaint = entry.startTime;
                    }
                }
            });

            observer.observe({ entryTypes: ['paint', 'largest-contentful-paint'] });

            // Cumulative Layout Shift
            let cls = 0;
            const clsObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        cls += entry.value;
                    }
                }
                this.performanceMetrics.cumulativeLayoutShift = cls;
            });

            clsObserver.observe({ entryTypes: ['layout-shift'] });

            console.log('✅ Web Vitals tracking enabled');
        } catch (error) {
            console.error('⚠️  Web Vitals not supported:', error);
        }
    },

    /**
     * Track user behavior
     */
    trackUserBehavior() {
        // Track clicks
        document.addEventListener('click', (e) => {
            const target = e.target.closest('[data-event]');
            if (target) {
                this.logEvent(target.dataset.event, {
                    element: target.tagName,
                    text: target.textContent.substring(0, 100)
                });
            }
        });

        // Track form submissions
        document.addEventListener('submit', (e) => {
            const form = e.target;
            this.logEvent('form_submit', {
                form: form.id || form.name,
                fields: form.elements.length
            });
        });

        // Track searches
        if (document.getElementById('searchInput')) {
            document.getElementById('searchInput').addEventListener('change', (e) => {
                if (e.target.value) {
                    this.logEvent('search', {
                        query: e.target.value,
                        length: e.target.value.length
                    });
                }
            });
        }

        console.log('✅ Behavior tracking enabled');
    },

    /**
     * Log an event
     */
    logEvent(eventName, eventData = {}) {
        const event = {
            id: `${this.sessionId}-${this.events.length}`,
            name: eventName,
            timestamp: new Date().toISOString(),
            data: eventData,
            userAgent: navigator.userAgent.substring(0, 50)
        };

        this.events.push(event);

        // Keep only last 1000 events
        if (this.events.length > 1000) {
            this.events.shift();
        }

        console.log(`📍 Event: ${eventName}`, eventData);
    },

    /**
     * Track API call performance
     */
    trackAPICall(endpoint, duration, success = true, errorMessage = null) {
        const call = {
            endpoint,
            duration,
            success,
            errorMessage,
            timestamp: new Date().toISOString()
        };

        this.performanceMetrics.apiCallDurations.push(call);

        this.logEvent('api_call', {
            endpoint,
            duration: `${duration}ms`,
            success
        });

        console.log(`🚀 API: ${endpoint} - ${duration}ms`);
    },

    /**
     * Track cache performance
     */
    trackCachePerformance(hitRate, avgResponseTime) {
        const stat = {
            timestamp: new Date().toISOString(),
            hitRate,
            avgResponseTime
        };

        this.performanceMetrics.cacheStats.push(stat);

        this.logEvent('cache_performance', {
            hitRate: `${hitRate}%`,
            avgResponseTime: `${avgResponseTime}ms`
        });
    },

    /**
     * Get performance report
     */
    getPerformanceReport() {
        const apiCalls = this.performanceMetrics.apiCallDurations;
        const avgApiTime = apiCalls.length > 0
            ? (apiCalls.reduce((sum, c) => sum + c.duration, 0) / apiCalls.length).toFixed(0)
            : 0;

        const successRate = apiCalls.length > 0
            ? ((apiCalls.filter(c => c.success).length / apiCalls.length) * 100).toFixed(2)
            : 0;

        return {
            pageLoadTime: `${this.performanceMetrics.pageLoadTime}ms`,
            firstContentfulPaint: `${Math.round(this.performanceMetrics.firstContentfulPaint)}ms`,
            largestContentfulPaint: `${Math.round(this.performanceMetrics.largestContentfulPaint)}ms`,
            cumulativeLayoutShift: this.performanceMetrics.cumulativeLayoutShift.toFixed(3),
            apiMetrics: {
                totalCalls: apiCalls.length,
                avgDuration: `${avgApiTime}ms`,
                successRate: `${successRate}%`,
                slowestCall: apiCalls.length > 0 
                    ? Math.max(...apiCalls.map(c => c.duration)) + 'ms'
                    : 'N/A'
            },
            webVitalsScore: this.calculateWebVitalsScore()
        };
    },

    /**
     * Calculate Web Vitals score
     */
    calculateWebVitalsScore() {
        let score = 100;

        // LCP score
        const lcp = this.performanceMetrics.largestContentfulPaint;
        if (lcp > 4000) score -= 30;
        else if (lcp > 2500) score -= 15;

        // FCP score
        const fcp = this.performanceMetrics.firstContentfulPaint;
        if (fcp > 3000) score -= 20;
        else if (fcp > 1800) score -= 10;

        // CLS score
        const cls = this.performanceMetrics.cumulativeLayoutShift;
        if (cls > 0.25) score -= 25;
        else if (cls > 0.1) score -= 10;

        return Math.max(0, score);
    },

    /**
     * Get event statistics
     */
    getEventStats() {
        const grouped = this.events.reduce((acc, event) => {
            acc[event.name] = (acc[event.name] || 0) + 1;
            return acc;
        }, {});

        return {
            totalEvents: this.events.length,
            eventTypes: grouped,
            mostCommon: Object.entries(grouped).sort(([, a], [, b]) => b - a)[0]
        };
    },

    /**
     * Get user behavior insights
     */
    getUserInsights() {
        const stats = this.getEventStats();
        const sessionDuration = this.getSessionDuration();
        const apiMetrics = this.performanceMetrics.apiCallDurations;

        return {
            sessionId: this.sessionId,
            sessionDuration: `${Math.round(sessionDuration / 1000)}s`,
            totalInteractions: stats.totalEvents,
            mainActivities: stats.eventTypes,
            apiSuccess: apiMetrics.length > 0 
                ? (apiMetrics.filter(c => c.success).length / apiMetrics.length * 100).toFixed(0) + '%'
                : 'N/A',
            performance: this.getPerformanceReport()
        };
    },

    /**
     * Get session duration
     */
    getSessionDuration() {
        if (this.events.length === 0) return 0;
        const firstEvent = new Date(this.events[0].timestamp);
        const lastEvent = new Date(this.events[this.events.length - 1].timestamp);
        return lastEvent - firstEvent;
    },

    /**
     * Export analytics
     */
    exportAnalytics(format = 'json') {
        const data = {
            sessionId: this.sessionId,
            events: this.events,
            performance: this.getPerformanceReport(),
            insights: this.getUserInsights()
        };

        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {
            return this.eventsToCSV();
        }
    },

    /**
     * Convert events to CSV
     */
    eventsToCSV() {
        const headers = ['Event', 'Timestamp', 'Data'];
        const rows = this.events.map(e => [
            e.name,
            e.timestamp,
            JSON.stringify(e.data).substring(0, 100)
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        return csv;
    },

    /**
     * Get all analytics data
     */
    getAllAnalytics() {
        return {
            session: {
                id: this.sessionId,
                startTime: this.events[0]?.timestamp,
                endTime: this.events[this.events.length - 1]?.timestamp,
                duration: this.getSessionDuration()
            },
            events: this.events,
            performance: this.performanceMetrics,
            insights: this.getUserInsights(),
            report: this.getPerformanceReport()
        };
    }
};

// Initialize analytics on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AnalyticsManager.init());
} else {
    AnalyticsManager.init();
}

console.log('✅ Analytics manager loaded');
