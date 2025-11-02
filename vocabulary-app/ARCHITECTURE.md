# Architecture Overview

This application now uses a hybrid architecture:

## Components

### 1. **Frontend** (React + TypeScript)
- Location: `frontend/`
- Handles UI and user interactions
- Calls Cloudflare Worker for authentication and game data
- In production, never connects to the Rust backend directly

### 2. **Cloudflare Worker** (TypeScript + Hono)
- Location: `worker/`
- Handles authentication endpoints:
  - `POST /api/auth/register` - User registration
  - `POST /api/auth/login` - User login
  - `GET /api/auth/me` - Get current user info
- Uses Cloudflare D1 database for user storage
- Proxies vocabulary endpoints to the Rust backend:
  - `GET /api/game/words`
  - `GET /api/game/words/:id`
- Attaches Cloudflare Access service-token headers when calling the backend
- **Progress tracking endpoints have been removed**

### 3. **Rust Backend** (Axum)
- Location: `backend/`
- Handles game logic endpoints:
  - `GET /health` - Health check
  - `GET /words` - Get all words
  - `GET /words/:id` - Get a specific word by ID
- Runs on your local machine at `http://localhost:8080` by default
- Exposed to the Worker via Cloudflare Tunnel + Access in production
- CORS remains enabled for local development

## Setup Instructions

### 1. Start the Rust Backend
```bash
cd vocabulary-app/backend
cargo run
```

The backend will start on `http://localhost:8080`

### 2. Start the Cloudflare Worker (for auth)
```bash
cd vocabulary-app/worker
npm install
npm run dev
```

### 3. Start the Frontend
```bash
cd vocabulary-app/frontend
npm install
npm run dev
```

## Configuration

### Frontend Environment Variables
You can configure the API endpoints using environment variables:

- `VITE_API_BASE` - Cloudflare Worker API base URL (default: `/api`)

Example `.env.local` file:
```
VITE_API_BASE=/api
```

### Worker Environment Variables / Secrets

- `JWT_SECRET` (secret) - Used to sign and verify JWT tokens
- `REGISTRATION_SECRET` (secret) - Shared secret required for account creation
- `GAME_API_BASE` (var) - Base URL for the Rust backend (`http://localhost:8080` locally, `https://api.<domain>` in production)
- `CF_ACCESS_CLIENT_ID` / `CF_ACCESS_CLIENT_SECRET` (secrets) - Cloudflare Access service token used when the Worker calls the backend through the tunnel

## Flow

1. User logs in → Frontend calls Cloudflare Worker
2. After login → Frontend fetches words from the Worker
3. Worker retrieves words from the Rust backend via Cloudflare Tunnel + Access
4. Game play → All logic handled client-side (no backend calls for tracking)

## Notes

- The Rust backend currently uses hardcoded words. In production, this should connect to a database.
- Progress tracking has been removed from both frontend and backend.
- The frontend will show an error if the Worker cannot reach the Rust backend (e.g., tunnel down, Access secrets missing).
