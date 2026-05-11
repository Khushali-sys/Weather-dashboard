# Backend Implementation Guide

## Current Backend

The backend in this project is currently a lightweight Express server.

It is used for:

- `/health`
- `/api/status`

## Current Requirements

- Node.js
- npm

## Not Required

- MongoDB
- Redis
- Mongoose
- database migrations
- seed scripts

## Run

From the project root:

```powershell
.\start-backend.bat
```

Or manually:

```powershell
cd D:\Projects\Weather-dashboard\backend
npm install
npm start
```

## Why This Changed

Older project notes described a larger planned backend with database persistence and caching.

That is not the current runnable implementation.

The current project is:

- frontend-first
- WeatherAPI-driven
- browser-storage-based for local preferences and history
- optional backend only

## Future Expansion

If you later want a full backend, you can add:

- MongoDB for persistence
- Redis for caching
- authentication
- saved user preferences
- server-side analytics

But none of that is required now.
