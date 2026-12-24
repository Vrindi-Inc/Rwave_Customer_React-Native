/** Values from the .env file. Expo only reads names that start with EXPO_PUBLIC_. */
export const env = {
  apiServiceBaseUrl: (process.env.EXPO_PUBLIC_API_SERVICE_BASE_URL ?? '').replace(/\/+$/, ''),
  entraAuthority: (process.env.EXPO_PUBLIC_ENTRA_AUTHORITY ?? '').replace(/\/+$/, ''),
  entraClientId: process.env.EXPO_PUBLIC_ENTRA_CLIENT_ID ?? '',
  entraApiScope: process.env.EXPO_PUBLIC_ENTRA_API_SCOPE ?? '',
} as const;
