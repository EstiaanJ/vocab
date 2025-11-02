import type { AuthResponse, User, WordProgress } from '../../shared/types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export async function login(username: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Login failed');
  }

  return response.json();
}

export async function register(
  username: string,
  password: string,
  secret: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password, secret }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Registration failed');
  }

  return response.json();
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

export async function trackProgress(
  token: string,
  wordId: number,
  isCorrect: boolean
): Promise<void> {
  const response = await fetch(`${API_BASE}/progress`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ wordId, isCorrect }),
  });

  if (!response.ok) {
    throw new Error('Failed to track progress');
  }
}

export async function getProgress(
  token: string,
  wordIds: number[]
): Promise<{ progress: WordProgress[] }> {
  const response = await fetch(
    `${API_BASE}/progress?wordIds=${wordIds.join(',')}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to get progress');
  }

  return response.json();
}

