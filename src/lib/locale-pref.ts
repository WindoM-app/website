import type { Locale } from '../routes';

/** What the visitor chose in the Settings menu. `auto` follows the browser. */
export type LocalePref = 'auto' | 'en' | 'he';

export const LOCALE_KEY = 'windom-locale';

export function readLocalePref(storage: Pick<Storage, 'getItem'> | undefined = safe()): LocalePref {
  const v = storage?.getItem(LOCALE_KEY);
  return v === 'en' || v === 'he' ? v : 'auto';
}

export function writeLocalePref(
  pref: LocalePref,
  storage: Pick<Storage, 'setItem' | 'removeItem'> | undefined = safe(),
) {
  try {
    if (pref === 'auto') storage?.removeItem(LOCALE_KEY);
    else storage?.setItem(LOCALE_KEY, pref);
  } catch {
    /* private mode: the choice then lasts only for the page, which is the honest fallback */
  }
}

/** The language `auto` resolves to, from `navigator.languages`. */
export function autoLocale(languages: readonly string[]): Locale {
  for (const l of languages) {
    const base = l.toLowerCase().split('-')[0];
    if (base === 'he' || base === 'iw') return 'he';
    if (base === 'en') return 'en';
  }
  return 'en';
}

function safe(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
