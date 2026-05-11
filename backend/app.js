import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';

const app = express();

app.use(helmet({
    contentSecurityPolicy: false
}));
app.use(cors());
app.use(compression());
app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'weather-dashboard-backend',
        timestamp: new Date().toISOString()
    });
});

app.get('/api/status', (req, res) => {
    res.status(200).json({
        message: 'Backend is running',
        frontend: 'Use the frontend app to fetch weather data directly from WeatherAPI.',
        endpoints: ['/health', '/api/status']
    });
});

app.use((req, res) => {
    res.status(404).json({
        error: 'Not found',
        path: req.originalUrl
    });
});

export default app;
