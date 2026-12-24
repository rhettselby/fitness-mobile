// Reads the API address from EXPO_PUBLIC_API_URL.

// Falls back to a local backend so the app never reaches production by accident.
// Must stay a static `process.env.EXPO_PUBLIC_…` reference for Expo to inline it.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/+$/, '');
