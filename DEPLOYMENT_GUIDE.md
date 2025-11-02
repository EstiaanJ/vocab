# Simple Cloudflare Deployment Guide

## Overview

You have:
- **Frontend**: React app in `vocabulary-app/frontend/`
- **API**: Worker with Hono in `vocabulary-app/worker/`

For Cloudflare, you need **TWO separate deployments**:
1. **Cloudflare Pages** - for your React frontend
2. **Cloudflare Worker** - for your API

## Step 1: Set Up D1 Database

1. Go to Cloudflare Dashboard → **Workers & Pages** → **D1**
2. Click **Create database**
3. **Database name**: `vocabulary_db`
4. Click **Create**
5. **Note your Database ID** - you'll need this for `wrangler.toml`

### Initialize Database Schema

```bash
cd vocabulary-app/worker
npx wrangler d1 execute vocabulary_db --file=./schema.sql
```

Or using the database ID:
```bash
npx wrangler d1 execute YOUR_DATABASE_ID --file=./schema.sql
```

## Step 2: Set Up Authentication Secrets

You need to set two secrets for authentication:

### Generate JWT Secret
```bash
openssl rand -hex 32
```
Save this value - you'll need it as `JWT_SECRET`.

### Set Worker Secrets

**Option A: Using Wrangler CLI**
```bash
cd vocabulary-app/worker
npx wrangler secret put JWT_SECRET
# Paste your generated JWT secret

npx wrangler secret put REGISTRATION_SECRET
# Enter a secret string that you'll share with people who can create accounts
```

**Option B: Using Cloudflare Dashboard**
1. Go to **Workers & Pages** → Your worker → **Settings** → **Variables**
2. Scroll to **Secrets** section
3. Add `JWT_SECRET` (use the generated value)
4. Add `REGISTRATION_SECRET` (use your chosen registration secret)

## Step 3: Deploy the Worker (API)

### Update wrangler.toml

Edit `vocabulary-app/worker/wrangler.toml` and uncomment/update the D1 database section:

```toml
[[d1_databases]]
binding = "DB"
database_name = "vocabulary_db"
database_id = "YOUR_DATABASE_ID"
```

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

## Step 4: Deploy the Frontend (Pages)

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

## Step 5: Connect Frontend to Worker

After both are deployed, you need to configure the frontend to call your Worker API:

**Option A: Set Environment Variable (Recommended)**

1. Find your Worker URL: Go to **Workers & Pages** → Your Worker → Copy the URL (e.g., `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev`)
2. Go to your **Pages** project → **Settings** → **Environment Variables**
3. Add variable:
   - **Name**: `VITE_API_BASE`
   - **Value**: `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev/api`
   - Apply to: **Production** and **Preview**
4. Click **Save**
5. **IMPORTANT: Redeploy required!** Vite environment variables are baked into the build at compile time, so you MUST trigger a new deployment:
   - Go to **Deployments** tab
   - Click **Retry deployment** on the latest deployment, OR
   - Push a new commit to trigger automatic deployment
6. Wait for the new deployment to complete, then refresh your site

**Option B: Use Cloudflare Functions Integration (Alternative)**

If you want to keep using relative `/api` paths, you can set up Functions integration to automatically route `/api/*` requests from Pages to your Worker. However, the environment variable approach above is simpler.

## Step 6: Verify Setup

After setting the environment variable and redeploying:
- Check that `API_BASE` in your browser console shows your Worker URL (not just `/api`)
- Try registering a user - it should now hit your Worker endpoint

## Authentication

The app now requires users to log in:

- **Registration**: Users need a registration secret (set as `REGISTRATION_SECRET`) to create accounts
- **Login**: Username and password only (no email required)
- **Progress Tracking**: User progress for each word is automatically tracked
- **Passwords**: Stored as PBKDF2 hashes (never in plaintext)
- **Sessions**: JWT tokens stored in browser localStorage (expires after 7 days)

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
# Set up secrets for local development
npx wrangler secret put JWT_SECRET
npx wrangler secret put REGISTRATION_SECRET
# Run dev server
npm run dev
# Runs on http://localhost:8787
```

The frontend will call the worker API at `http://localhost:8787/api` in development.

### Local Database Setup

For local development, you'll need to create a local D1 database:

```bash
cd vocabulary-app/worker
npx wrangler d1 create vocabulary_db --local
npx wrangler d1 execute vocabulary_db --local --file=./schema.sql
```

Update `wrangler.toml` to use local database for development, or use `--remote` flag when running dev.

## That's It!

- **Frontend URL**: Your Pages URL (e.g., `vocab.pages.dev`)
- **API URL**: Your Worker URL (e.g., `vocabulary-worker.YOUR_ACCOUNT.workers.dev/api`)

The frontend will automatically call the Worker API in production using the `VITE_API_URL` environment variable.

