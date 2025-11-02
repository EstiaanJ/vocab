# Simple Cloudflare Deployment Guide

## Overview

You have:
- **Frontend**: React app in `vocabulary-app/frontend/`
- **API**: Worker with Hono in `vocabulary-app/worker/`

For Cloudflare, you need **TWO separate deployments**:
1. **Cloudflare Pages** - for your React frontend
2. **Cloudflare Worker** - for your API

## Step 1: Deploy the Worker (API)

### Option A: Using Cloudflare Dashboard (the dialog you saw)

1. Go to Cloudflare Dashboard → **Workers & Pages**
2. Click **Create application** → **Workers**
3. Choose **Connect to Git**
4. Select your repository: `EstiaanJ/vocab`

**Settings:**
- **Project name**: `vocabulary-worker` (or any name)
- **Root directory**: `vocabulary-app/worker` (set in Advanced settings)
- **Build command**: *(leave empty - not needed for Workers)*
- **Deploy command**: `npx wrangler deploy` (should be pre-filled)
- **Advanced → Root directory**: `vocabulary-app/worker`
- Click **Create and deploy**

**Important**: Make sure the Root directory in Advanced settings is set to `vocabulary-app/worker`. This tells Cloudflare where your `wrangler.toml` and worker code are.

### Option B: Manual Deployment (one-time setup)

```bash
cd vocabulary-app/worker
npm install
npx wrangler login
npx wrangler deploy
```

**Note your Worker URL** - it will be something like: `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev`

## Step 2: Deploy the Frontend (Pages)

1. Go to Cloudflare Dashboard → **Workers & Pages**
2. Click **Create application** → **Pages**
3. Choose **Connect to Git**
4. Select your repository: `EstiaanJ/vocab`

**Settings:**
- **Project name**: `vocab` (or any name)
- **Root directory**: `vocabulary-app/frontend`
- **Build command**: `npm install && npm run build`
- **Build output directory**: `dist` (Pages should auto-detect this)
- Click **Save and Deploy**

## Step 3: Connect Frontend to Worker

After both are deployed:

1. Go to your **Pages** project → **Settings** → **Environment Variables**
2. Add variable:
   - **Name**: `VITE_API_URL`
   - **Value**: `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev/api`
   - Apply to: **Production** and **Preview**
3. Click **Save**
4. Trigger a new deployment (push a commit or redeploy)

## Step 4: Update Frontend API URL (if needed)

Make sure your frontend code uses the environment variable. Check `vocabulary-app/frontend/src/App.tsx` - it should use:

```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';
```

## Local Development

**Frontend:**
```bash
cd vocabulary-app/frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

**Worker:**
```bash
cd vocabulary-app/worker
npm install
npm run dev
# Runs on http://localhost:8787
```

The frontend will call the worker API at `http://localhost:8787/api` in development.

## That's It!

- **Frontend URL**: Your Pages URL (e.g., `vocab.pages.dev`)
- **API URL**: Your Worker URL (e.g., `vocabulary-worker.YOUR_ACCOUNT.workers.dev/api`)

The frontend will automatically call the Worker API in production using the `VITE_API_URL` environment variable.

