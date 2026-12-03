import en from './locales/en.json';
import ar from './locales/ar.json';

const localeCache = { en, ar };
let currentLang = 'en';

export function setLanguage(lang) {
  if (['en', 'ar'].includes(lang)) {
    currentLang = lang;
  }
}

export function getLanguage() {
  return currentLang;
}

export function t(key, locale = null) {
  const lang = locale || currentLang;
  const dict = localeCache[lang] || {};

  if (Array.isArray(key)) {
    return key.map(k => t(k, lang));
  }

  const parts = key.split('.');
  let value = dict;

  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = value[part];
    } else {
      return key;
    }
  }

  return typeof value === 'string' ? value : key;
}

export function tHtml(key, locale = null) {
  return t(key, locale);
}

export function getAllKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (typeof value === 'string') {
      keys.push(fullKey);
    } else if (typeof value === 'object' && value !== null) {
      keys.push(...getAllKeys(value, fullKey));
    }
  }
  return keys;
}

export { localeCache };