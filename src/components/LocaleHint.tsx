import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Locale } from '../routes';
import { translatedPath } from '../lib/docs';
import {
  autoLocale,
  dismissLocaleHint,
  LOCALE_EVENT,
  localeHintDismissed,
  readLocalePref,
  writeLocalePref,
} from '../lib/locale-pref';

/** Each entry is written in the language being offered, for the reader who needs it. */
const T = {
  en: {
    label: 'Language suggestion',
    text: 'Also in English.',
    go: 'Switch to English',
    close: 'Dismiss',
  },
  he: { label: 'הצעת שפה', text: 'זמין גם בעברית.', go: 'לעבור לעברית', close: 'סגירת ההצעה' },
} as const;

/**
 * A one-line suggestion on a first visit whose browser language is not the page's.
 * It never redirects: a link someone followed is followed. Client-only, so the
 * prerendered files are the same for every reader.
 */
export function LocaleHint({ locale, current }: { locale: Locale; current?: string }) {
  const [offer, setOffer] = useState<{ to: Locale; path: string } | null>(null);

  useEffect(() => {
    setOffer(null);
    if (!current || readLocalePref() !== 'auto' || localeHintDismissed()) return;
    const to = autoLocale(navigator.languages ?? [navigator.language]);
    const path = to === locale ? undefined : translatedPath(current, to);
    if (path) setOffer({ to, path });
    const hide = () => setOffer(null);
    window.addEventListener(LOCALE_EVENT, hide);
    return () => window.removeEventListener(LOCALE_EVENT, hide);
  }, [locale, current]);

  if (!offer) return null;
  const t = T[offer.to];
  return (
    <aside className="locale-hint" aria-label={t.label} lang={offer.to} dir={offer.to === 'he' ? 'rtl' : 'ltr'}>
      <p>{t.text}</p>
      <Link to={offer.path} onClick={() => writeLocalePref(offer.to)} viewTransition>
        {t.go}
      </Link>
      <button
        type="button"
        aria-label={t.close}
        onClick={() => {
          dismissLocaleHint();
          setOffer(null);
        }}
      >
        <span aria-hidden="true">×</span>
      </button>
    </aside>
  );
}
