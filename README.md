# Smart Weather Dashboard

A modern weather dashboard built with vanilla HTML, CSS, and JavaScript, with an optional lightweight Node.js backend.

## Status

Working.

## Quick Start

### Frontend

```powershell
cd D:\Projects\Weather-dashboard
.\start-frontend.bat
```

Open:

```text
http://localhost:8000/index.html
```

### Optional Backend

```powershell
cd D:\Projects\Weather-dashboard
.\start-backend.bat
```

Open:

```text
http://localhost:3000/health
```

## Features

- City search
- Current weather
- Five day forecast
- Theme switching
- Search history
- Favorites
- Weather insights
- Responsive UI
- Offline caching

## Tech Stack

### Frontend

- HTML
- CSS
- JavaScript
- WeatherAPI
- localStorage
- IndexedDB
- Service Worker

### Backend

- Node.js
- Express
- dotenv
- cors
- helmet
- compression

## Database Requirement

No database is required for the current version.

You do not need:

- MongoDB
- Redis

The current app works as a frontend-first weather dashboard.
