import { loadCachedRates, saveCachedRates } from './storage';

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export const SUPPORTED_CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
];

export const CURRENCY_MAP = SUPPORTED_CURRENCIES.reduce((acc, item) => {
  acc[item.code] = item;
  return acc;
}, {});

const SUPPORTED_CODES = SUPPORTED_CURRENCIES.map((c) => c.code);

export function getCurrencyOptions() {
  return SUPPORTED_CURRENCIES.map((c) => ({
    code: c.code,
    label: `${c.code} – ${c.name}`,
    symbol: c.symbol,
    searchText: `${c.code} ${c.name} ${c.symbol}`.toLowerCase(),
  }));
}

function filterSupportedRates(rawRates, baseCurrency) {
  const rates = { [baseCurrency]: 1 };
  for (const code of SUPPORTED_CODES) {
    if (typeof rawRates?.[code] === 'number') {
      rates[code] = rawRates[code];
    }
  }
  return rates;
}

async function fetchFromOpenErApi(baseCurrency) {
  const url = `https://open.er-api.com/v6/latest/${encodeURIComponent(baseCurrency)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ExchangeRate-API HTTP ${response.status}`);
  }

  const data = await response.json();
  if (data?.result !== 'success' || !data?.rates) {
    throw new Error('ExchangeRate-API returned an invalid payload');
  }

  const providerDate = data.time_last_update_utc
    ? new Date(data.time_last_update_utc).toISOString().slice(0, 10)
    : null;

  return {
    base: baseCurrency,
    rates: filterSupportedRates(data.rates, baseCurrency),
    providerDate,
    sourceName: 'ExchangeRate-API (Open)',
  };
}

async function fetchFromJsDelivrFallback(baseCurrency) {
  const lowerBase = baseCurrency.toLowerCase();
  const url = `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(lowerBase)}.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Fallback API HTTP ${response.status}`);
  }

  const data = await response.json();
  const table = data?.[lowerBase];
  if (!table) {
    throw new Error('Fallback API returned an invalid payload');
  }

  const normalized = {};
  for (const code of SUPPORTED_CODES) {
    const val = table[code.toLowerCase()];
    if (typeof val === 'number') {
      normalized[code] = val;
    }
  }

  return {
    base: baseCurrency,
    rates: filterSupportedRates(normalized, baseCurrency),
    providerDate: data.date || null,
    sourceName: 'fawazahmed0 / jsDelivr',
  };
}

export async function fetchExchangeRates(baseCurrency = 'INR', { forceRefresh = false } = {}) {
  const cached = loadCachedRates(baseCurrency);
  const now = Date.now();

  if (!forceRefresh && cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return { ...cached, fromCache: true };
  }

  let fetched;
  try {
    fetched = await fetchFromOpenErApi(baseCurrency);
  } catch (primaryError) {
    try {
      fetched = await fetchFromJsDelivrFallback(baseCurrency);
    } catch {
      throw primaryError;
    }
  }

  const payload = {
    ...fetched,
    fetchedAt: now,
  };

  saveCachedRates(baseCurrency, payload);
  return { ...payload, fromCache: false };
}