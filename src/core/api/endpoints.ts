import { env } from '@/core/config/env';

// Add the paths of our API service here when they are ready, for example:
// export const endpoints = { stores: '/api/v1/stores' } as const;

export function apiUrl(path: string) {
  if (!env.apiServiceBaseUrl) {
    throw new Error('EXPO_PUBLIC_API_SERVICE_BASE_URL is not set in the .env file.');
  }
  return env.apiServiceBaseUrl + path;
}
