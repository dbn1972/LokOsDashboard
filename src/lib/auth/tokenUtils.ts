/** Utility to read the stored auth token outside of React context. */
const TOKEN_KEY = 'lakhpati_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
