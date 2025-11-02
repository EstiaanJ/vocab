import type { AuthResponse, User, Word } from '../../shared/types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export async function login(username: string, password: string): Promise<AuthResponse> {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    const contentType = response.headers.get('content-type');
    const text = await response.text();
    
    console.log('Login response status:', response.status);
    console.log('Login response headers:', contentType);
    console.log('Login response body:', text);

    if (!response.ok) {
      let errorMessage = 'Login failed';
      try {
        const error = JSON.parse(text);
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = text || response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    try {
      return JSON.parse(text);
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError);
      throw new Error(`Invalid response from server: ${text.substring(0, 100)}`);
    }
  } catch (error) {
    console.error('Login API error:', error);
    throw error;
  }
}

export async function register(
  username: string,
  password: string,
  secret: string
): Promise<AuthResponse> {
  try {
    const url = `${API_BASE}/auth/register`;
    console.log('Register API URL:', url);
    console.log('API_BASE:', API_BASE);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password, secret }),
    });

    const contentType = response.headers.get('content-type');
    const text = await response.text();
    
    console.log('Register response status:', response.status);
    console.log('Register response headers:', contentType);
    console.log('Register response body:', text);

    if (!response.ok) {
      let errorMessage = 'Registration failed';
      try {
        const error = JSON.parse(text);
        errorMessage = error.error || errorMessage;
      } catch {
        // Not JSON, use the text or status text
        errorMessage = text || response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    try {
      return JSON.parse(text);
    } catch (parseError) {
      console.error('Failed to parse JSON response:', parseError);
      throw new Error(`Invalid response from server: ${text.substring(0, 100)}`);
    }
  } catch (error) {
    console.error('Register API error:', error);
    throw error;
  }
}

export async function getCurrentUser(token: string): Promise<{ user: User }> {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get user');
  }

  return response.json();
}

// Get words from Rust backend
export async function getWords(token: string): Promise<Word[]> {
  const response = await fetch(`${API_BASE}/game/words`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch words');
  }

  return response.json();
}
