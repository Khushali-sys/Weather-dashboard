# 🚀 Weather Dashboard Backend - Complete Node.js/Express API

## 📋 Project Overview

This is a **production-ready backend** for the enhanced weather dashboard featuring:

- ✅ RESTful API with Express.js
- ✅ MongoDB database for persistence
- ✅ JWT authentication & authorization
- ✅ Rate limiting & security
- ✅ Caching strategy (Redis)
- ✅ Real-time WebSocket support
- ✅ Comprehensive error handling
- ✅ Logging & monitoring
- ✅ Data validation & sanitization
- ✅ API documentation (Swagger)

---

## 📁 Complete File Structure

```
weather-dashboard-backend/
│
├── 📂 config/
│   ├── database.js              # MongoDB connection
│   ├── redis.js                 # Redis setup
│   ├── environment.js           # Env variables
│   └── constants.js             # App constants
│
├── 📂 src/
│   │
│   ├── 📂 models/               # Database schemas
│   │   ├── User.js              # User schema
│   │   ├── WeatherData.js       # Weather cache
│   │   ├── FavoriteCity.js      # User favorites
│   │   ├── Alert.js             # Weather alerts
│   │   ├── AnalyticsEvent.js    # User analytics
│   │   └── Comparison.js        # City comparisons
│   │
│   ├── 📂 routes/               # API endpoints
│   │   ├── auth.js              # Login/register
│   │   ├── weather.js           # Weather endpoints
│   │   ├── favorites.js         # Favorite cities
│   │   ├── alerts.js            # Alert management
│   │   ├── analytics.js         # Analytics data
│   │   ├── comparison.js        # City comparison
│   │   ├── insights.js          # Weather insights
│   │   └── user.js              # User profile
│   │
│   ├── 📂 controllers/          # Business logic
│   │   ├── authController.js
│   │   ├── weatherController.js
│   │   ├── favoritesController.js
│   │   ├── alertsController.js
│   │   ├── analyticsController.js
│   │   ├── comparisonController.js
│   │   ├── insightsController.js
│   │   └── userController.js
│   │
│   ├── 📂 middleware/           # Custom middleware
│   │   ├── auth.js              # JWT verification
│   │   ├── errorHandler.js      # Error handling
│   │   ├── validation.js        # Input validation
│   │   ├── rateLimit.js         # Rate limiting
│   │   ├── cache.js             # Caching layer
│   │   ├── logging.js           # Request logging
│   │   └── cors.js              # CORS setup
│   │
│   ├── 📂 services/             # Business services
│   │   ├── weatherService.js    # Weather logic
│   │   ├── cacheService.js      # Cache management
│   │   ├── emailService.js      # Email notifications
│   │   ├── analyticsService.js  # Analytics processing
│   │   ├── insightsService.js   # Insights generation
│   │   └── authService.js       # Auth logic
│   │
│   ├── 📂 utils/                # Helper functions
│   │   ├── logger.js            # Logging utility
│   │   ├── validators.js        # Validation rules
│   │   ├── errors.js            # Custom errors
│   │   ├── helpers.js           # Helper functions
│   │   └── constants.js         # App constants
│   │
│   ├── 📂 websocket/            # Real-time features
│   │   ├── socketHandler.js     # Socket.io setup
│   │   ├── events.js            # Socket events
│   │   └── namespaces.js        # Socket namespaces
│   │
│   └── 📂 jobs/                 # Background jobs
│       ├── weatherSync.js       # Sync weather data
│       ├── alertChecker.js      # Check alerts
│       └── cleanup.js           # Data cleanup
│
├── 📂 tests/                    # Test suite
│   ├── unit/                    # Unit tests
│   ├── integration/             # Integration tests
│   └── fixtures/                # Test data
│
├── 📂 docs/                     # Documentation
│   ├── API.md                   # API endpoints
│   ├── SETUP.md                 # Setup guide
│   ├── ARCHITECTURE.md          # Architecture docs
│   └── DEPLOYMENT.md            # Deployment guide
│
├── .env.example                 # Environment template
├── .env.production              # Production env
├── .gitignore                   # Git ignore
├── package.json                 # Dependencies
├── server.js                    # Entry point
├── app.js                       # Express app
├── swagger.js                   # API documentation
└── README.md                    # Documentation
```

---

## 📦 Dependencies (package.json)

```json
{
  "name": "weather-dashboard-api",
  "version": "1.0.0",
  "description": "Advanced weather dashboard backend API",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest --detectOpenHandles",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/",
    "migrate": "node scripts/migrate.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "dotenv": "^16.0.3",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "express-rate-limit": "^6.7.0",
    "express-validator": "^7.0.0",
    "redis": "^4.6.5",
    "socket.io": "^4.5.4",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "morgan": "^1.10.0",
    "axios": "^1.3.4",
    "joi": "^17.9.1",
    "winston": "^3.8.2",
    "pm2": "^5.3.0",
    "swagger-ui-express": "^4.6.0",
    "swagger-jsdoc": "^6.2.8",
    "node-cron": "^3.0.2",
    "nodemailer": "^6.9.1",
    "compression": "^1.7.4",
    "express-mongo-sanitize": "^2.2.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22",
    "jest": "^29.5.0",
    "supertest": "^6.3.3",
    "eslint": "^8.40.0",
    "jest-mongodb": "^4.8.1"
  },
  "engines": {
    "node": ">=16.0.0"
  }
}
```

---

## 🔧 Key Files & Their Purpose

### Entry Point: `server.js`
```
- Initialize Express app
- Connect database
- Start server
- Setup graceful shutdown
```

### Main App: `app.js`
```
- Configure Express middleware
- Setup routes
- Error handling
- WebSocket setup
```

### Config Files: `config/`
```
- database.js: MongoDB connection pooling
- redis.js: Redis client setup
- environment.js: Env variable validation
- constants.js: Application constants
```

### Models: `src/models/`
```
- User: User accounts & profiles
- WeatherData: Cached weather
- FavoriteCity: User favorites
- Alert: Weather alerts
- AnalyticsEvent: User behavior
- Comparison: City comparisons
```

### Routes: `src/routes/`
```
- auth.js: Authentication endpoints
- weather.js: Weather data endpoints
- favorites.js: Favorite cities management
- alerts.js: Alert management
- analytics.js: Analytics endpoints
- comparison.js: City comparison
- insights.js: Insights generation
- user.js: User profile management
```

### Controllers: `src/controllers/`
```
- authController: Login/register logic
- weatherController: Fetch & cache weather
- favoritesController: CRUD favorites
- alertsController: Alert management
- analyticsController: Track events
- comparisonController: City comparison
- insightsController: Generate insights
- userController: User profile
```

### Middleware: `src/middleware/`
```
- auth.js: JWT verification
- errorHandler.js: Global error handling
- validation.js: Request validation
- rateLimit.js: Rate limiting
- cache.js: Response caching
- logging.js: Request logging
- cors.js: CORS configuration
```

### Services: `src/services/`
```
- weatherService: Core weather logic
- cacheService: Caching operations
- emailService: Email notifications
- analyticsService: Analytics processing
- insightsService: Insights generation
- authService: Authentication logic
```

---

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register           # Register user
POST   /api/auth/login              # Login
POST   /api/auth/refresh            # Refresh token
POST   /api/auth/logout             # Logout
POST   /api/auth/verify             # Verify email
```

### Weather
```
GET    /api/weather/:city           # Get weather for city
GET    /api/weather/:city/forecast  # Get 5-day forecast
GET    /api/weather/cache/stats     # Cache statistics
POST   /api/weather/search          # Search weather
```

### Favorites
```
GET    /api/favorites               # Get all favorites
POST   /api/favorites               # Add favorite
PUT    /api/favorites/:id           # Update favorite
DELETE /api/favorites/:id           # Delete favorite
GET    /api/favorites/comparison    # Compare favorites
```

### Alerts
```
GET    /api/alerts                  # Get user alerts
POST   /api/alerts                  # Create alert
PUT    /api/alerts/:id              # Update alert
DELETE /api/alerts/:id              # Delete alert
POST   /api/alerts/:id/snooze       # Snooze alert
```

### Analytics
```
GET    /api/analytics               # Get analytics
POST   /api/analytics/event         # Track event
GET    /api/analytics/report        # Generate report
GET    /api/analytics/dashboard     # Dashboard data
```

### Comparison
```
POST   /api/comparison              # Compare cities
GET    /api/comparison/:id          # Get comparison
GET    /api/comparison/stats        # Comparison stats
```

### Insights
```
GET    /api/insights/:city          # Get insights
POST   /api/insights/analyze        # Analyze weather
GET    /api/insights/recommendations # Get recommendations
```

### User
```
GET    /api/user/profile            # Get profile
PUT    /api/user/profile            # Update profile
POST   /api/user/settings           # Update settings
GET    /api/user/preferences        # Get preferences
```

---

## 🔐 Security Features

### Authentication
- JWT with refresh tokens
- Bcrypt password hashing
- Email verification
- Password reset flow
- Session management

### Authorization
- Role-based access control
- Resource ownership checks
- API key authentication

### Rate Limiting
- Per-user limits
- Per-IP limits
- Endpoint-specific limits
- Sliding window implementation

### Input Validation
- Request body validation
- Query parameter validation
- Data sanitization
- SQL injection prevention

### Security Headers
- Helmet.js for security headers
- CORS configuration
- HTTPS enforcement
- HSTS headers

---

## 💾 Database Schema

### User
```
{
  _id: ObjectId,
  email: String (unique),
  username: String,
  password: String (hashed),
  profile: {
    firstName: String,
    lastName: String,
    avatar: String,
    location: String
  },
  preferences: {
    theme: String,
    units: String,
    language: String,
    notifications: Boolean
  },
  settings: {
    alertThresholds: Object,
    emailNotifications: Boolean,
    soundEnabled: Boolean
  },
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### WeatherData
```
{
  _id: ObjectId,
  city: String,
  country: String,
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  current: {
    temp: Number,
    humidity: Number,
    windSpeed: Number,
    description: String,
    icon: String
  },
  forecast: Array,
  cachedAt: Date,
  expiresAt: Date,
  source: String
}
```

### FavoriteCity
```
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  city: String,
  country: String,
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  order: Number,
  addedAt: Date,
  lastChecked: Date
}
```

### Alert
```
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  city: String,
  type: String (enum),
  threshold: Number,
  severity: String,
  isActive: Boolean,
  snoozedUntil: Date,
  createdAt: Date,
  triggeredAt: Date
}
```

### AnalyticsEvent
```
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  eventType: String,
  data: Object,
  timestamp: Date,
  userAgent: String,
  ip: String,
  sessionId: String
}
```

---

## 🔄 Request/Response Flow

```
Request
  ↓
Middleware (auth, validation, logging)
  ↓
Rate Limiting Check
  ↓
Cache Check (Redis)
  ↓
Route Handler
  ↓
Controller (Business Logic)
  ↓
Service Layer (Core Operations)
  ↓
Database/API Call
  ↓
Response Formatting
  ↓
Cache Update
  ↓
Response to Client
```

---

## 🚀 Getting Started

### 1. Installation
```bash
cd weather-dashboard-backend
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env with your settings
```

### 3. Database Setup
```bash
# MongoDB must be running
npm run migrate
```

### 4. Start Development
```bash
npm run dev
```

### 5. Run Tests
```bash
npm test
npm run test:coverage
```

### 6. API Documentation
Visit `http://localhost:5000/api/docs` for Swagger documentation

---

## 🌟 Advanced Features

### 1. Real-Time Updates (WebSocket)
- Live weather updates
- Real-time alerts
- User notifications
- Live comparisons

### 2. Caching Strategy
- Redis for hot data
- MongoDB for persistence
- Cache invalidation
- TTL management

### 3. Background Jobs
- Weather data sync (every 10 min)
- Alert checking (every 5 min)
- Data cleanup (daily)
- Report generation (weekly)

### 4. Analytics
- Event tracking
- User behavior analysis
- Performance metrics
- Dashboard data

### 5. Insights Generation
- Natural language summaries
- Recommendations
- Predictions
- Health advisories

---

## 📊 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Server** | Node.js + Express.js |
| **Database** | MongoDB |
| **Cache** | Redis |
| **Real-time** | Socket.io |
| **Authentication** | JWT + Bcrypt |
| **Validation** | Joi + Express-validator |
| **Logging** | Winston |
| **Documentation** | Swagger |
| **Testing** | Jest + Supertest |
| **Security** | Helmet + CORS |

---

## 🔒 Environment Variables

```
# Server
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
MONGODB_URI=mongodb://localhost:27017/weather-dashboard
MONGODB_POOL_SIZE=10

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRE=30d

# External APIs
OPENWEATHERMAP_API_KEY=your_api_key
SENDGRID_API_KEY=your_sendgrid_key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log

# Session
SESSION_SECRET=your_session_secret
SESSION_TIMEOUT=3600000
```

---

## ✅ Production Checklist

- [ ] Environment variables configured
- [ ] Database backups setup
- [ ] Redis clustering configured
- [ ] SSL/HTTPS enabled
- [ ] Rate limiting tuned
- [ ] Logging configured
- [ ] Error monitoring setup
- [ ] Health checks implemented
- [ ] Load testing completed
- [ ] Security audit passed
- [ ] API documentation reviewed
- [ ] Database indexes optimized
- [ ] Caching strategy verified
- [ ] Backup & restore tested
- [ ] Monitoring dashboards setup

---

## 📚 Documentation Files

All documentation will be in the `docs/` folder:

1. **API.md** - Complete API reference
2. **SETUP.md** - Installation & setup guide
3. **ARCHITECTURE.md** - System architecture
4. **DEPLOYMENT.md** - Deployment guide
5. **SECURITY.md** - Security guidelines
6. **TESTING.md** - Testing guidelines

---

## 🎯 This Backend Demonstrates

✅ **Express.js Mastery** - Middleware, routing, error handling
✅ **MongoDB Skills** - Schema design, indexing, aggregation
✅ **REST API Design** - HATEOAS, proper HTTP methods
✅ **Security** - Authentication, authorization, validation
✅ **Performance** - Caching, database optimization
✅ **Real-time** - WebSocket, event-driven
✅ **DevOps** - Logging, monitoring, error handling
✅ **Testing** - Unit, integration, E2E tests
✅ **Documentation** - Swagger, code comments
✅ **Scalability** - Load balancing, clustering ready

---

**Next: I'll provide all the code files for the backend implementation!**