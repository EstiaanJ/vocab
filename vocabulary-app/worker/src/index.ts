import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { hashPassword, verifyPassword, generateJWT, verifyJWT, extractToken } from './auth';

type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
  REGISTRATION_SECRET: string;
  CF_ACCESS_CLIENT_ID?: string;
  CF_ACCESS_CLIENT_SECRET?: string;
  GAME_API_BASE?: string;
};

type Variables = {
  userId?: number;
  username?: string;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use('/*', cors());

async function fetchFromBackend(
  c: { env: Bindings },
  path: string,
  init?: RequestInit
) {
  const backendBase = c.env.GAME_API_BASE;
  if (!backendBase) {
    console.warn('GAME_API_BASE not set, defaulting to http://localhost:8080');
  }

  const headers = new Headers(init?.headers || {});
  const hasAccessHeaders = Boolean(
    c.env.CF_ACCESS_CLIENT_ID && c.env.CF_ACCESS_CLIENT_SECRET
  );
  if (hasAccessHeaders) {
    headers.set('CF-Access-Client-Id', c.env.CF_ACCESS_CLIENT_ID!);
    headers.set('CF-Access-Client-Secret', c.env.CF_ACCESS_CLIENT_SECRET!);
  } else {
    console.warn(
      'CF Access service token not configured; forwarding request without Access headers'
    );
  }

  const base = (backendBase || 'http://localhost:8080').replace(/\/$/, '');
  const url = `${base}/${path.replace(/^\//, '')}`;

  const requestInit: RequestInit = {
    ...init,
    headers,
  };

  console.log('Proxying backend request', {
    url,
    method: requestInit.method || 'GET',
    hasAccessHeaders,
  });

  const response = await fetch(url, requestInit);
  const preview = await response.clone().text();

  console.log('Backend response', {
    status: response.status,
    statusText: response.statusText,
    bodyPreview: preview.slice(0, 200),
  });

  if (!response.ok) {
    throw new Error(
      `Backend request failed with status ${response.status} ${response.statusText}`
    );
  }

  return response;
}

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

// Proxy game data through the Worker so that backend stays behind Access
app.get('/api/game/words', authMiddleware, async (c) => {
  try {
    const response = await fetchFromBackend(c, '/words');
    const words = await response.json();
    return c.json(words);
  } catch (error) {
    console.error('Failed to fetch words from backend', error);
    return c.json({ error: 'Failed to fetch words from backend' }, 502);
  }
});

app.get('/api/game/words/:id', authMiddleware, async (c) => {
  const { id } = c.req.param();
  try {
    const response = await fetchFromBackend(c, `/words/${id}`);
    const word = await response.json();
    return c.json(word);
  } catch (error) {
    console.error(`Failed to fetch word ${id} from backend`, error);
    return c.json({ error: 'Failed to fetch word from backend' }, 502);
  }
});


// Test endpoint
app.get('/api/test', (c) => {
  return c.json({ message: 'Hello from Worker!' });
});

export default app;
