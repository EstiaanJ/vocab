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
    console.log('Register endpoint called');
    
    // Check if environment variables are set
    if (!c.env.REGISTRATION_SECRET) {
      console.error('REGISTRATION_SECRET not set');
      return c.json({ error: 'Server configuration error' }, 500);
    }
    
    if (!c.env.JWT_SECRET) {
      console.error('JWT_SECRET not set');
      return c.json({ error: 'Server configuration error' }, 500);
    }
    
    if (!c.env.DB) {
      console.error('DB binding not available');
      return c.json({ error: 'Database not available' }, 500);
    }

    let body;
    try {
      body = await c.req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ error: 'Invalid request body' }, 400);
    }

    const { username, password, secret } = body;
    console.log('Register request:', { username, hasPassword: !!password, hasSecret: !!secret });

    if (!username || !password || !secret) {
      return c.json({ error: 'Username, password, and secret are required' }, 400);
    }

    // Verify registration secret
    if (secret !== c.env.REGISTRATION_SECRET) {
      console.log('Invalid registration secret provided');
      return c.json({ error: 'Invalid registration secret' }, 403);
    }

    // Check if username already exists
    let existingUser;
    try {
      existingUser = await c.env.DB.prepare(
        'SELECT id FROM users WHERE username = ?'
      ).bind(username).first();
    } catch (dbError) {
      console.error('Database error checking existing user:', dbError);
      return c.json({ error: 'Database error' }, 500);
    }

    if (existingUser) {
      return c.json({ error: 'Username already taken' }, 409);
    }

    // Hash password
    let passwordHash;
    try {
      passwordHash = await hashPassword(password);
    } catch (hashError) {
      console.error('Password hashing error:', hashError);
      return c.json({ error: 'Failed to process password' }, 500);
    }

    // Create user
    let result;
    try {
      result = await c.env.DB.prepare(
        'INSERT INTO users (username, password_hash) VALUES (?, ?)'
      ).bind(username, passwordHash).run();
    } catch (dbError) {
      console.error('Database error creating user:', dbError);
      return c.json({ error: 'Failed to create user' }, 500);
    }

    if (!result.success) {
      console.error('User creation failed:', result);
      return c.json({ error: 'Failed to create user' }, 500);
    }

    const userId = result.meta.last_row_id;
    console.log('User created successfully:', userId);

    // Generate JWT token
    let token;
    try {
      token = await generateJWT(userId, username, c.env.JWT_SECRET);
    } catch (jwtError) {
      console.error('JWT generation error:', jwtError);
      return c.json({ error: 'Failed to create session' }, 500);
    }

    return c.json({ token, user: { id: userId, username } });
  } catch (error) {
    console.error('Unexpected error in register endpoint:', error);
    return c.json({ error: 'Internal server error', details: error instanceof Error ? error.message : String(error) }, 500);
  }
});

// Login
app.post('/api/auth/login', async (c) => {
  try {
    console.log('Login endpoint called');
    
    if (!c.env.DB) {
      console.error('DB binding not available');
      return c.json({ error: 'Database not available' }, 500);
    }
    
    if (!c.env.JWT_SECRET) {
      console.error('JWT_SECRET not set');
      return c.json({ error: 'Server configuration error' }, 500);
    }

    let body;
    try {
      body = await c.req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ error: 'Invalid request body' }, 400);
    }

    const { username, password } = body;

    if (!username || !password) {
      return c.json({ error: 'Username and password are required' }, 400);
    }

    // Get user from database
    let user;
    try {
      user = await c.env.DB.prepare(
        'SELECT id, username, password_hash FROM users WHERE username = ?'
      ).bind(username).first<{
        id: number;
        username: string;
        password_hash: string;
      }>();
    } catch (dbError) {
      console.error('Database error during login:', dbError);
      return c.json({ error: 'Database error' }, 500);
    }

    if (!user) {
      return c.json({ error: 'Invalid username or password' }, 401);
    }

    // Verify password
    let isValid;
    try {
      isValid = await verifyPassword(password, user.password_hash);
    } catch (verifyError) {
      console.error('Password verification error:', verifyError);
      return c.json({ error: 'Failed to verify password' }, 500);
    }

    if (!isValid) {
      return c.json({ error: 'Invalid username or password' }, 401);
    }

    // Generate JWT token
    let token;
    try {
      token = await generateJWT(user.id, user.username, c.env.JWT_SECRET);
    } catch (jwtError) {
      console.error('JWT generation error:', jwtError);
      return c.json({ error: 'Failed to create session' }, 500);
    }

    return c.json({ token, user: { id: user.id, username: user.username } });
  } catch (error) {
    console.error('Unexpected error in login endpoint:', error);
    return c.json({ error: 'Internal server error', details: error instanceof Error ? error.message : String(error) }, 500);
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
