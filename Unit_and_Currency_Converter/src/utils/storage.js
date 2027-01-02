const FAVORITES_KEY = 'convertly_favorites_v1';
const HISTORY_KEY = 'convertly_history_v1';
const RATES_CACHE_KEY = 'convertly_rates_cache_v1';
const MAX_HISTORY_ITEMS = 50;

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently ignore storage quota or privacy mode errors
  }
}

export function loadFavorites() {
  return safeRead(FAVORITES_KEY, []);
}

export function saveFavorites(favorites) {
  safeWrite(FAVORITES_KEY, favorites);
}

export function loadHistory() {
  return safeRead(HISTORY_KEY, []);
}

export function saveHistory(history) {
  const trimmed = history.slice(0, MAX_HISTORY_ITEMS);
  safeWrite(HISTORY_KEY, trimmed);
}

export function clearHistoryStorage() {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}

export function loadCachedRates(baseCurrency) {
  const cache = safeRead(RATES_CACHE_KEY, {});
  return cache[baseCurrency] || null;
}

export function saveCachedRates(baseCurrency, payload) {
  const cache = safeRead(RATES_CACHE_KEY, {});
  cache[baseCurrency] = payload;
  safeWrite(RATES_CACHE_KEY, cache);
}