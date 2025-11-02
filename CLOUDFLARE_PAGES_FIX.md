# Fixing Cloudflare Pages Configuration

## The Problem

You're getting `./deploy.sh: not found` because the script either:
- Isn't committed to git, or
- The path resolution is different in the Cloudflare build environment

## Solution

### ✅ Use a Simple Command (Recommended)

**In Cloudflare Pages settings, change the deploy command to:**

```
echo "Build complete"
```

Or even simpler:
```
true
```

Both commands do nothing (no-op) but satisfy the required deploy command field. **Cloudflare Pages automatically deploys the `dist/` folder after the build completes**, so you don't need the deploy command to do anything.

## Why This Works

1. The **build command** (`npm install && npm run build`) creates the `dist/` folder
2. The **deploy command** just needs to be valid (can be empty/nothing)
3. **Pages automatically picks up and deploys** anything in the `dist/` folder

## Current Correct Settings

```
Project name: vocab
Root directory: vocabulary-app/frontend
Build command: npm install && npm run build
Deploy command: echo "Build complete"  ← Change this!
Builds for non-production branches: ✅ (checked)
```

## Alternative: Remove Deploy Script Dependency

If you want to keep using a script:
1. Make sure `vocabulary-app/frontend/deploy.sh` is committed to git
2. Make sure it's executable
3. But honestly, just use `echo "Build complete"` - it's simpler!

## After Fixing

Once you change the deploy command to `echo "Build complete"` or `true`, your build should succeed and Pages will automatically deploy your static site.
