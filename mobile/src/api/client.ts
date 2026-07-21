import type { LoginResponse } from '../types/api';

const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api').replace(
  /\/$/,
  '',
);
const demoEmail = process.env.EXPO_PUBLIC_DEMO_EMAIL ?? 'jivan@example.com';
const demoPassword = process.env.EXPO_PUBLIC_DEMO_PASSWORD ?? 'password';

let accessToken: string | null = null;
let loginPromise: Promise<string> | null = null;

type ErrorPayload = {
  message?: string;
  errors?: Record<string, string[]>;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload?: ErrorPayload,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as T & ErrorPayload;

  if (!response.ok) {
    throw new ApiError(
      payload.message ?? 'Something went wrong. Please try again.',
      response.status,
      payload,
    );
  }

  return payload;
}

async function login(): Promise<string> {
  const response = await fetch(`${apiUrl}/login`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: demoEmail,
      password: demoPassword,
      device_name: 'expo-development',
    }),
  });
  const payload = await parseJson<LoginResponse>(response);
  accessToken = payload.data.token;

  return accessToken;
}

async function getToken(): Promise<string> {
  if (accessToken) {
    return accessToken;
  }

  if (!loginPromise) {
    loginPromise = login().finally(() => {
      loginPromise = null;
    });
  }

  return loginPromise;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  retryUnauthorized = true,
): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  if (response.status === 401 && retryUnauthorized) {
    accessToken = null;

    return apiRequest<T>(path, init, false);
  }

  return parseJson<T>(response);
}
