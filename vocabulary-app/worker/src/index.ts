import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  ASSETS?: {
    fetch: typeof fetch;
  };
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

// API routes - these should be defined before the catch-all static route
app.get('/api/test', (c) => {
  return c.json({ message: 'Hello from Worker!' });
});

// Serve static files from frontend/dist (when using wrangler dev with [site] config)
// For local development: First build the frontend (cd frontend && npm run build)
// Then the worker will serve the built files
// In production with Cloudflare Pages, Pages will serve the frontend
// and only /api/* routes will hit the worker
app.get('*', async (c) => {
  // Try to serve static files if ASSETS binding is available
  if (c.env.ASSETS) {
    const url = new URL(c.req.url);
    let pathname = url.pathname;
    
    // Default to index.html for root or non-file paths
    if (pathname === '/' || !pathname.includes('.')) {
      pathname = '/index.html';
    }
    
    try {
      const assetResponse = await c.env.ASSETS.fetch(new URL(pathname, url.origin).toString());
      if (assetResponse.status !== 404) {
        return assetResponse;
      }
    } catch (e) {
      // Fall through to 404
    }
  }
  
  // If no static assets or not found, return helpful message
  return c.html(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Vocabulary App - Worker Running</title>
        <style>
          body { font-family: system-ui; max-width: 600px; margin: 50px auto; padding: 20px; }
          code { background: #f0f0f0; padding: 2px 6px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <h1>✅ Worker is running!</h1>
        <p>API endpoint: <a href="/api/test"><code>/api/test</code></a></p>
        <hr>
        <h2>Local Development Setup:</h2>
        <p>To serve the frontend locally, you have two options:</p>
        <ol>
          <li><strong>Run frontend separately:</strong>
            <pre>cd frontend && npm run dev</pre>
            Then access the app at <code>http://localhost:5173</code>
          </li>
          <li><strong>Serve from worker:</strong>
            <pre>cd frontend && npm run build</pre>
            Then restart the worker to serve the built files
          </li>
        </ol>
      </body>
    </html>
  `, 200);
});

export default app;
