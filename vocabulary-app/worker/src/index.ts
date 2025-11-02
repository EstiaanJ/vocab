import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

// API routes only
app.get('/api/test', (c) => {
  return c.json({ message: 'Hello from Worker!' });
});

export default app;
