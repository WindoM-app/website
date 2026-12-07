import type { Locale } from '../routes';

/** What the visitor chose in the Settings menu. `auto` follows the browser. */
export type LocalePref = 'auto' | 'en' | 'he';

export const LOCALE_KEY = 'windom-locale';
/** Set once the first-visit suggestion is no longer wanted. Separate, because `auto` stores nothing above. */
export const HINT_KEY = 'windom-locale-hint';
/** Fired on `window` when a choice is made, so an open suggestion can leave. */
export const LOCALE_EVENT = 'windom-locale';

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
  dismissLocaleHint();
}

export function dismissLocaleHint() {
  try {
    safe()?.setItem(HINT_KEY, 'dismissed');
  } catch {
    /* private mode: it is gone for this page only */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(LOCALE_EVENT));
}

export function localeHintDismissed(): boolean {
  return safe()?.getItem(HINT_KEY) != null;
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
