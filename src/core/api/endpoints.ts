import { env } from '@/core/config/env';

/** The paths of our API service. They come after EXPO_PUBLIC_API_SERVICE_BASE_URL. */
export const endpoints = {
  restaurants: '/restaurants',
  addresses: '/addresses',
} as const;

export function apiUrl(path: string) {
  if (!env.apiServiceBaseUrl) {
    throw new Error('EXPO_PUBLIC_API_SERVICE_BASE_URL is not set in the .env file.');
  }
  return env.apiServiceBaseUrl + path;
}
