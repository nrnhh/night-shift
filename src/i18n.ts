import en from './content/en.json';
import az from './content/az.json';

export type Lang = 'en' | 'az';
export type SiteContent = typeof en;

export const CONTENT: Record<Lang, SiteContent> = { en, az };

const STORAGE_KEY = 'night-shift-lang';

export function detectInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('lang');
    if (param === 'en' || param === 'az') {
      return param;
    }
  } catch {
    // ignore URL parsing errors
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'az') {
      return saved;
    }
  } catch {
    // localStorage may be unavailable
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('az')) {
    return 'az';
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function getContent(lang: Lang): SiteContent {
  return CONTENT[lang];
}
