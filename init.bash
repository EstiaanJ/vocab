#!/bin/bash

# Minimal TypeScript Project Skeleton for Cloudflare Workers + Frontend

echo "🚀 Creating project skeleton..."

mkdir -p vocabulary-app
cd vocabulary-app

# Create folder structure
mkdir -p worker/src
mkdir -p frontend/src
mkdir -p shared

# ============================================
# SHARED (for types you'll use in both)
# ============================================
cat > shared/types.ts << 'EOF'
// Define your shared types here
export interface Word {
  // Your word structure
}
EOF

# ============================================
# WORKER SETUP
# ============================================
cd worker

npm init -y

# Install minimal dependencies
npm install -D wrangler typescript @cloudflare/workers-types
npm install hono

# TypeScript config
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2021",
    "lib": ["ES2021"],
    "module": "ES2022",
    "moduleResolution": "node",
    "types": ["@cloudflare/workers-types"],
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true
  },
  "include": ["src/**/*", "../shared/**/*"]
}
EOF

# Wrangler config
cat > wrangler.toml << 'EOF'
name = "vocabulary-worker"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# Uncomment after creating D1 database
# [[d1_databases]]
# binding = "DB"
# database_name = "vocabulary_db"
# database_id = "your-database-id"
EOF

# Empty worker entry point
cat > src/index.ts << 'EOF'
import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

// Your API routes here
app.get('/api/test', (c) => {
  return c.json({ message: 'Hello from Worker!' });
});

export default app;
EOF

# Package.json scripts
npm pkg set scripts.dev="wrangler dev"
npm pkg set scripts.deploy="wrangler deploy"

# Empty schema file
cat > schema.sql << 'EOF'
-- Your database schema here
CREATE TABLE IF NOT EXISTS words (
  id INTEGER PRIMARY KEY AUTOINCREMENT
  -- add your columns
);
EOF

cd ..

# ============================================
# FRONTEND SETUP
# ============================================
cd frontend

npm create vite@latest . -- --template react-ts
npm install

# Empty API client
cat > src/api.ts << 'EOF'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

export const api = {
  // Your API methods here
  async test() {
    const response = await fetch(`${API_URL}/test`);
    return response.json();
  }
};
EOF

# Minimal App
cat > src/App.tsx << 'EOF'
import { useState, useEffect } from 'react';
import { api } from './api';

function App() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.test().then(data => setMessage(data.message));
  }, []);

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Vocabulary App</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;
EOF

# Environment files
cat > .env.local << 'EOF'
VITE_API_URL=http://localhost:8787/api
EOF

cat > .env.production << 'EOF'
VITE_API_URL=https://your-worker.workers.dev/api
EOF

cd ..

# ============================================
# ROOT FILES
# ============================================

cat > .gitignore << 'EOF'
node_modules/
dist/
.env
.env.local
.wrangler/
*.log
.DS_Store
EOF

cat > README.md << 'EOF'
# Vocabulary App

## Setup

### Worker
```bash
cd worker
npm install

# Create D1 database
npx wrangler d1 create vocabulary_db
# Copy database_id to wrangler.toml

# Run locally
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Structure
- `worker/` - Cloudflare Worker (API)
- `frontend/` - React frontend
- `shared/` - Shared TypeScript types
EOF

echo "✅ Skeleton created!"
