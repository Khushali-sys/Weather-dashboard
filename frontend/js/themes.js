/* ============================================
   THEMES.JS - Theme Management
   ============================================ */

const THEMES = {
    light: {
        name: 'Light',
        mode: 'light',
        colors: {
            primary: '#f97316',
            secondary: '#0ea5e9',
            accent: '#16a34a',
            background: '#f8fafc',
            surface: '#ffffff',
            text: '#0f172a',
            textSecondary: '#334155',
            border: '#cbd5e1'
        }
    },
    dark: {
        name: 'Dark',
        mode: 'dark',
        colors: {
            primary: '#fb923c',
            secondary: '#38bdf8',
            accent: '#4ade80',
            background: '#020617',
            surface: '#0f172a',
            text: '#e2e8f0',
            textSecondary: '#cbd5e1',
            border: '#334155'
        }
    }
};

const ThemeManager = {
    currentTheme: 'light',
    systemPreference: 'dark',
    activeMode: 'dark',
    initialized: false,

    init() {
        if (this.initialized) {
            return;
        }

        this.initialized = true;
        this.detectSystemPreference();
        this.loadSavedTheme();
        this.applyTheme(this.currentTheme);
        this.setupThemeListener();
        console.log(`Theme manager initialized (${this.currentTheme})`);
    },

    detectSystemPreference() {
        if (!window.matchMedia) {
            return;
        }

        this.systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    },

    setupThemeListener() {
        if (!window.matchMedia) {
            return;
        }

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
            this.systemPreference = event.matches ? 'dark' : 'light';
            if (this.currentTheme === 'auto') {
                this.applyTheme('auto');
                window.dispatchEvent(new CustomEvent('themechange', {
                    detail: { theme: 'auto' }
                }));
            }
        });
    },

    loadSavedTheme() {
        const saved = Storage.getThemePreference();
        if (saved === 'auto' || saved === 'light' || saved === 'dark') {
            this.currentTheme = saved;
            return;
        }

        this.currentTheme = this.systemPreference;
    },

    applyTheme(themeName) {
        const resolvedTheme = themeName === 'auto' ? this.systemPreference : themeName;
        const theme = THEMES[resolvedTheme];

        if (!theme) {
            return false;
        }

        this.currentTheme = themeName;
        this.activeMode = theme.mode;

        const root = document.documentElement;
        root.style.setProperty('--theme-primary', theme.colors.primary);
        root.style.setProperty('--theme-secondary', theme.colors.secondary);
        root.style.setProperty('--theme-accent', theme.colors.accent);
        root.style.setProperty('--theme-background', theme.colors.background);
        root.style.setProperty('--theme-surface', theme.colors.surface);
        root.style.setProperty('--theme-text', theme.colors.text);
        root.style.setProperty('--theme-text-secondary', theme.colors.textSecondary);
        root.style.setProperty('--theme-border', theme.colors.border);

        document.body.classList.remove('theme-light', 'theme-dark');
        document.body.classList.add(`theme-${theme.mode}`);
        document.body.dataset.theme = themeName;
        root.dataset.themeMode = theme.mode;

        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        metaThemeColor.content = theme.colors.background;

        Storage.saveThemePreference(themeName);
        return true;
    },

    switchTheme(themeName) {
        if (themeName !== 'auto' && !THEMES[themeName]) {
            return false;
        }

        const applied = this.applyTheme(themeName);
        if (applied) {
            window.dispatchEvent(new CustomEvent('themechange', {
                detail: { theme: themeName }
            }));
        }

        return applied;
    },

    getCurrentTheme() {
        return this.currentTheme;
    },

    getActiveMode() {
        return this.activeMode;
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ThemeManager.init());
} else {
    ThemeManager.init();
}

console.log('Theme manager loaded');
