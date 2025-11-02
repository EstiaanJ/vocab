import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { hashPassword, verifyPassword, generateJWT, verifyJWT, extractToken } from './auth';

type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
  REGISTRATION_SECRET: string;
};

type Variables = {
  userId?: number;
  username?: string;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use('/*', cors());

// Middleware to verify JWT token
async function authMiddleware(c: any, next: any) {
  const authHeader = c.req.header('Authorization');
  const token = extractToken(authHeader);

  if (!token) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const jwtSecret = c.env.JWT_SECRET;
  const payload = await verifyJWT(token, jwtSecret);

  if (!payload) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }

  c.set('userId', payload.userId);
  c.set('username', payload.username);
  await next();
}

// Register new user
app.post('/api/auth/register', async (c) => {
  try {
    const { username, password, secret } = await c.req.json();

    if (!username || !password || !secret) {
      return c.json({ error: 'Username, password, and secret are required' }, 400);
    }

    // Verify registration secret
    if (secret !== c.env.REGISTRATION_SECRET) {
      return c.json({ error: 'Invalid registration secret' }, 403);
    }

    // Check if username already exists
    const existingUser = await c.env.DB.prepare(
      'SELECT id FROM users WHERE username = ?'
    ).bind(username).first();

    if (existingUser) {
      return c.json({ error: 'Username already taken' }, 409);
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const result = await c.env.DB.prepare(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)'
    ).bind(username, passwordHash).run();

    if (!result.success) {
      return c.json({ error: 'Failed to create user' }, 500);
    }

    const userId = result.meta.last_row_id;

    // Generate JWT token
    const token = await generateJWT(userId, username, c.env.JWT_SECRET);

    return c.json({ token, user: { id: userId, username } });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Login
app.post('/api/auth/login', async (c) => {
  try {
    const { username, password } = await c.req.json();

    if (!username || !password) {
      return c.json({ error: 'Username and password are required' }, 400);
    }

    // Get user from database
    const user = await c.env.DB.prepare(
      'SELECT id, username, password_hash FROM users WHERE username = ?'
    ).bind(username).first<{
      id: number;
      username: string;
      password_hash: string;
    }>();

    if (!user) {
      return c.json({ error: 'Invalid username or password' }, 401);
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password_hash);

    if (!isValid) {
      return c.json({ error: 'Invalid username or password' }, 401);
    }

    // Generate JWT token
    const token = await generateJWT(user.id, user.username, c.env.JWT_SECRET);

    return c.json({ token, user: { id: user.id, username: user.username } });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get current user
app.get('/api/auth/me', authMiddleware, async (c) => {
  const userId = c.get('userId');
  const username = c.get('username');

  return c.json({ user: { id: userId, username } });
});

// Track word progress
app.post('/api/progress', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const { wordId, isCorrect } = await c.req.json();

    if (wordId === undefined || isCorrect === undefined) {
      return c.json({ error: 'wordId and isCorrect are required' }, 400);
    }

    // Check if progress record exists
    const existing = await c.env.DB.prepare(
      'SELECT id, correct_count, incorrect_count FROM user_word_progress WHERE user_id = ? AND word_id = ?'
    ).bind(userId, wordId).first<{
      id: number;
      correct_count: number;
      incorrect_count: number;
    }>();

    const now = Math.floor(Date.now() / 1000);

    if (existing) {
      // Update existing progress
      if (isCorrect) {
        await c.env.DB.prepare(
          'UPDATE user_word_progress SET correct_count = correct_count + 1, last_practiced_at = ? WHERE id = ?'
        ).bind(now, existing.id).run();
      } else {
        await c.env.DB.prepare(
          'UPDATE user_word_progress SET incorrect_count = incorrect_count + 1, last_practiced_at = ? WHERE id = ?'
        ).bind(now, existing.id).run();
      }
    } else {
      // Create new progress record
      if (isCorrect) {
        await c.env.DB.prepare(
          'INSERT INTO user_word_progress (user_id, word_id, correct_count, incorrect_count, last_practiced_at) VALUES (?, ?, 1, 0, ?)'
        ).bind(userId, wordId, now).run();
      } else {
        await c.env.DB.prepare(
          'INSERT INTO user_word_progress (user_id, word_id, correct_count, incorrect_count, last_practiced_at) VALUES (?, ?, 0, 1, ?)'
        ).bind(userId, wordId, now).run();
      }
    }

    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get user progress for words
app.get('/api/progress', authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const wordIds = c.req.query('wordIds');

    if (!wordIds) {
      return c.json({ error: 'wordIds query parameter is required' }, 400);
    }

    const ids = wordIds.split(',').map(Number).filter((id: number) => !isNaN(id));

    if (ids.length === 0) {
      return c.json({ progress: [] });
    }

    const placeholders = ids.map(() => '?').join(',');
    const progress = await c.env.DB.prepare(
      `SELECT word_id, correct_count, incorrect_count, last_practiced_at FROM user_word_progress WHERE user_id = ? AND word_id IN (${placeholders})`
    ).bind(userId, ...ids).all<{
      word_id: number;
      correct_count: number;
      incorrect_count: number;
      last_practiced_at: number | null;
    }>();

    return c.json({ progress: progress.results || [] });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Test endpoint
app.get('/api/test', (c) => {
  return c.json({ message: 'Hello from Worker!' });
});

export default app;
