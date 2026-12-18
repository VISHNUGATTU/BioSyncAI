/**
 * BioSync AI — IP-Based Multi-Currency Pricing Utility
 * Auto-detects visitor country & currency from IP address with graceful
 * multi-provider fallback, timezone heuristic, and localized formatting.
 */

export const SUPPORTED_CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US', rateFromUsd: 1, roundTo: 1 },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', locale: 'en-IN', rateFromUsd: 63.3, roundTo: 100 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'en-IE', rateFromUsd: 0.92, roundTo: 1 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', locale: 'en-GB', rateFromUsd: 0.79, roundTo: 1 },
  AED: { code: 'AED', symbol: 'AED ', label: 'AED', locale: 'en-AE', rateFromUsd: 3.67, roundTo: 10 },
  SGD: { code: 'SGD', symbol: 'S$', label: 'SGD (S$)', locale: 'en-SG', rateFromUsd: 1.34, roundTo: 5 },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', locale: 'en-AU', rateFromUsd: 1.53, roundTo: 5 },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)', locale: 'en-CA', rateFromUsd: 1.38, roundTo: 5 },
  JPY: { code: 'JPY', symbol: '¥', label: 'JPY (¥)', locale: 'ja-JP', rateFromUsd: 150, roundTo: 500 },
  CHF: { code: 'CHF', symbol: 'CHF ', label: 'CHF', locale: 'de-CH', rateFromUsd: 0.88, roundTo: 1 },
  SAR: { code: 'SAR', symbol: 'SAR ', label: 'SAR', locale: 'en-SA', rateFromUsd: 3.75, roundTo: 10 },
};

const EUROZONE_COUNTRIES = new Set([
  'AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR',
  'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK',
]);

const COUNTRY_TO_CURRENCY = {
  IN: 'INR',
  US: 'USD',
  GB: 'GBP',
  UK: 'GBP',
  AE: 'AED',
  SG: 'SGD',
  AU: 'AUD',
  CA: 'CAD',
  JP: 'JPY',
  CH: 'CHF',
  SA: 'SAR',
};

const STORAGE_KEY = 'biosync_geo_currency_v1';

function resolveCurrencyFromCountry(countryCode, rawCurrencyCode) {
  if (rawCurrencyCode && SUPPORTED_CURRENCIES[rawCurrencyCode.toUpperCase()]) {
    return rawCurrencyCode.toUpperCase();
  }
  const cc = (countryCode || '').toUpperCase();
  if (COUNTRY_TO_CURRENCY[cc]) return COUNTRY_TO_CURRENCY[cc];
  if (EUROZONE_COUNTRIES.has(cc)) return 'EUR';
  return 'USD';
}

function guessFromBrowserTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') {
      return { currency: 'INR', countryName: 'India', source: 'timezone' };
    }
    if (tz === 'Europe/London') {
      return { currency: 'GBP', countryName: 'United Kingdom', source: 'timezone' };
    }
    if (tz.startsWith('Europe/Zurich')) {
      return { currency: 'CHF', countryName: 'Switzerland', source: 'timezone' };
    }
    if (tz.startsWith('Europe/')) {
      return { currency: 'EUR', countryName: 'Europe', source: 'timezone' };
    }
    if (tz === 'Asia/Dubai') {
      return { currency: 'AED', countryName: 'United Arab Emirates', source: 'timezone' };
    }
    if (tz === 'Asia/Singapore') {
      return { currency: 'SGD', countryName: 'Singapore', source: 'timezone' };
    }
    if (tz === 'Asia/Tokyo') {
      return { currency: 'JPY', countryName: 'Japan', source: 'timezone' };
    }
    if (tz.startsWith('Australia/')) {
      return { currency: 'AUD', countryName: 'Australia', source: 'timezone' };
    }
    if (tz === 'Asia/Riyadh') {
      return { currency: 'SAR', countryName: 'Saudi Arabia', source: 'timezone' };
    }
    if (tz.startsWith('America/Toronto') || tz.startsWith('America/Vancouver')) {
      return { currency: 'CAD', countryName: 'Canada', source: 'timezone' };
    }
  } catch {
    // ignore
  }
  return { currency: 'USD', countryName: 'United States', source: 'default' };
}

async function fetchJsonWithTimeout(url, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function detectUserCurrencyByIP() {
  try {
    const cached = sessionStorage.getItem(STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed?.currency && SUPPORTED_CURRENCIES[parsed.currency]) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  // Provider 1: ipapi.co
  try {
    const data = await fetchJsonWithTimeout('https://ipapi.co/json/', 3500);
    if (data && !data.error && (data.country_code || data.currency)) {
      const currency = resolveCurrencyFromCountry(data.country_code, data.currency);
      const result = {
        currency,
        countryName: data.country_name || data.country_code || 'Your Region',
        countryCode: data.country_code || '',
        source: 'ip',
      };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
      } catch {
        // ignore
      }
      return result;
    }
  } catch {
    // fall through to provider 2
  }

  // Provider 2: ipwho.is
  try {
    const data = await fetchJsonWithTimeout('https://ipwho.is/', 3500);
    if (data && data.success !== false && data.country_code) {
      const currency = resolveCurrencyFromCountry(data.country_code, data.currency?.code);
      const result = {
        currency,
        countryName: data.country || data.country_code,
        countryCode: data.country_code,
        source: 'ip',
      };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
      } catch {
        // ignore
      }
      return result;
    }
  } catch {
    // fall through to browser timezone heuristic
  }

  return guessFromBrowserTimezone();
}

/**
 * Converts a USD amount to the target currency and rounds to clean SaaS pricing.
 */
export function formatLocalizedPrice(usdAmount, currencyCode = 'USD') {
  if (usdAmount == null) return 'Custom';
  const cfg = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.USD;
  const raw = usdAmount * cfg.rateFromUsd;
  const step = cfg.roundTo || 1;
  let rounded = Math.round(raw / step) * step;

  // Give INR clean SaaS charm endings (e.g. ₹4,999 / ₹3,999 / ₹9,999)
  if (cfg.code === 'INR' && rounded >= 1000) {
    rounded = rounded - 1;
  }

  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: 0,
    }).format(rounded);
  } catch {
    return `${cfg.symbol}${rounded.toLocaleString()}`;
  }
}
