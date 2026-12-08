// Safe browser storage helpers used across feature services, hooks, and authentication

export const AUTH_TOKEN_KEY = 'maint_auth_token';

const LEGACY_AUTH_KEYS = [
  'maint_portal_auth_user_v1',
  'maint_portal_logged_out_v1',
];

export const loadFromStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
};

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
};

// Read JWT token from localStorage (Remember Me) or sessionStorage (normal session)
export const getToken = () => {
  if (typeof window === 'undefined') return null;

  try {
    return (
      localStorage.getItem(AUTH_TOKEN_KEY) ||
      sessionStorage.getItem(AUTH_TOKEN_KEY) ||
      null
    );
  } catch {
    return null;
  }
};

// Save JWT token based on Remember Me choice (localStorage = 7d, sessionStorage = 8h)
export const saveToken = (token, rememberMe = false) => {
  if (typeof window === 'undefined' || !token) return;

  try {
    // Remove legacy mock keys and clear the opposite storage location first
    LEGACY_AUTH_KEYS.forEach((key) => localStorage.removeItem(key));

    if (rememberMe) {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage errors
  }
};

// Remove JWT token from both localStorage and sessionStorage
export const clearToken = () => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    LEGACY_AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }
};
