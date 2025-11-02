# Cloudflare Setup Guide

## Pages Configuration

When setting up in the Cloudflare dashboard:

### Basic Settings
- **Project name**: `vocab`
- **Root directory**: `vocabulary-app/frontend`
- **Build command**: `npm install && npm run build`
- **Build output directory**: *(Not shown in UI - Pages auto-detects `dist` from Vite)*
- **Deploy command**: `./deploy.sh` (or `echo "Deploy complete"` - just needs to be a valid command)

### Environment Variables (in Pages settings)

Add these in Cloudflare Pages → Your Project → Settings → Environment Variables:

**Production:**
- `VITE_API_URL` = `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev/api`

**Preview (for branches):**
- `VITE_API_URL` = `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev/api`

*(Replace `YOUR_ACCOUNT` with your Cloudflare account subdomain)*

## Worker Deployment

### Option 1: Automatic via GitHub Actions (Recommended)

1. **Get Cloudflare API Token:**
   - Go to Cloudflare Dashboard → My Profile → API Tokens
   - Create a token with "Edit Cloudflare Workers" permissions
   - Add as secret: `CLOUDFLARE_API_TOKEN`

2. **Get Account ID:**
   - Go to your Workers dashboard
   - Copy your Account ID from the right sidebar
   - Add as secret: `CLOUDFLARE_ACCOUNT_ID`

3. **Set GitHub Secrets:**
   - Go to your GitHub repo → Settings → Secrets and variables → Actions
   - Add:
     - `CLOUDFLARE_API_TOKEN` (from step 1)
     - `CLOUDFLARE_ACCOUNT_ID` (from step 2)

4. **The workflow will automatically deploy when you push changes to `vocabulary-app/worker/`**

### Option 2: Manual Deployment

```bash
cd vocabulary-app/worker
npm install
npx wrangler login
npx wrangler deploy
```

## Worker Configuration

Update `vocabulary-app/worker/wrangler.toml` with your database ID (if using D1):

```toml
[[d1_databases]]
binding = "DB"
database_name = "vocabulary_db"
database_id = "your-actual-database-id"
```

## Connecting Pages to Worker

After deploying:
1. Worker URL will be: `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev`
2. API endpoints will be: `https://vocabulary-worker.YOUR_ACCOUNT.workers.dev/api/*`
3. Update `VITE_API_URL` in Pages environment variables to match

## Local Development

### Frontend
```bash
cd vocabulary-app/frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Worker
```bash
cd vocabulary-app/worker
npm install
npm run dev
# Runs on http://localhost:8787
```

Frontend will call the worker API at `http://localhost:8787/api` in development (via `.env.local`).

