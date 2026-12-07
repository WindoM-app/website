import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Locale } from '../routes';
import { translatedPath } from '../lib/docs';
import { areaPath } from '../area/paths';
import { auth } from '../area/auth';
import { useBootstrappedAuth } from '../area/hooks';
import { autoLocale, readLocalePref, writeLocalePref, type LocalePref } from '../lib/locale-pref';

const T = {
  en: {
    button: 'Profile and settings',
    signIn: 'Sign in',
    create: 'Create account',
    why: 'An account lets you publish layouts and like other people’s. Browsing needs none.',
    account: 'Account',
    profile: 'Profile',
    collections: 'My collections',
    templates: 'My templates',
    liked: 'Liked',
    data: 'Sessions & data',
    signOut: 'Sign out',
    language: 'Language',
    auto: 'Automatic',
    en: 'English',
    he: 'עברית',
    chosen: (l: string) => `Language: ${l}`,
    noTwin: 'This page has no translation; the choice applies from the next page.',
  },
  he: {
    button: 'פרופיל והגדרות',
    signIn: 'כניסה',
    create: 'יצירת חשבון',
    why: 'חשבון מאפשר לפרסם פריסות ולסמן אהבתי לפריסות של אחרים. לגלישה אין צורך בו.',
    account: 'החשבון שלי',
    profile: 'פרופיל',
    collections: 'האוספים שלי',
    templates: 'התבניות שלי',
    liked: 'אהבתי',
    data: 'התחברויות ונתונים',
    signOut: 'יציאה',
    language: 'שפה',
    auto: 'אוטומטי',
    en: 'English',
    he: 'עברית',
    chosen: (l: string) => `שפה: ${l}`,
    noTwin: 'לדף הזה אין תרגום; הבחירה תחול מהדף הבא.',
  },
} as const;

interface Props {
  locale: Locale;
  /** The page's own path, to find its twin when the language changes. */
  current?: string;
  /** Mobile: the menu lives inside the bar next to the toggle. */
  onNavigate?: () => void;
}

/**
 * The Profile / Settings menu: sign in or the account links, and the language.
 *
 * A disclosure (button + panel), not `role="menu"`: the panel holds links and
 * radios, which a menu role would force into arrow-key semantics we do not
 * implement. Esc and an outside click close it and focus returns to the button.
 */
export function ProfileMenu({ locale, current, onNavigate }: Props) {
  const t = T[locale];
  const status = useBootstrappedAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [pref, setPref] = useState<LocalePref>('auto');
  const [note, setNote] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const to = (p: string) => areaPath(locale, p);

  useEffect(() => setPref(readLocalePref()), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  // The session can end under an open menu (expired, or signed out in another tab). The
  // entry that had focus is then gone; keep the keyboard in the menu's button.
  useEffect(() => {
    if (open && document.activeElement === document.body) button.current?.focus();
    // Only a change of status: opening the menu with a mouse must not move focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  function choose(next: LocalePref) {
    setPref(next);
    writeLocalePref(next);
    const target: Locale = next === 'auto' ? autoLocale(navigator.languages ?? [navigator.language]) : next;
    const label = next === 'auto' ? t.auto : t[next];
    if (target === locale || !current) {
      setNote(t.chosen(label));
      return;
    }
    const twin = translatedPath(current, target);
    if (twin) {
      setOpen(false);
      navigate(twin, { viewTransition: true });
    } else {
      setNote(`${t.chosen(label)}. ${t.noTwin}`);
    }
  }

  const authed = status === 'authed';
  return (
    <div className="profile-menu" ref={root}>
      <button
        ref={button}
        type="button"
        className={`profile-trigger is-${status}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t.button}
        onClick={() => setOpen((v) => !v)}
      >
        <PersonGlyph />
      </button>
      <div className="profile-panel" id={panelId} hidden={!open}>
        <div className="profile-group">
          {status === 'unknown' ? null : authed ? (
            <Fragment key="in">
              <Link className="profile-item" to={to('/account')} onClick={close}>
                {t.account}
              </Link>
              <Link className="profile-item" to={to('/account/profile')} onClick={close}>
                {t.profile}
              </Link>
              <Link className="profile-item" to={to('/account/templates')} onClick={close}>
                {t.templates}
              </Link>
              <Link className="profile-item" to={to('/account/liked')} onClick={close}>
                {t.liked}
              </Link>
              <Link className="profile-item" to={to('/account/collections')} onClick={close}>
                {t.collections}
              </Link>
              <Link className="profile-item" to={to('/account/data')} onClick={close}>
                {t.data}
              </Link>
              <button
                type="button"
                className="profile-item"
                onClick={() => {
                  void auth.logout();
                  close();
                }}
              >
                {t.signOut}
              </button>
            </Fragment>
          ) : (
            <Fragment key="out">
              <p className="profile-note">{t.why}</p>
              <Link className="profile-item profile-primary" to={to('/signin')} onClick={close}>
                {t.signIn}
              </Link>
              <Link className="profile-item" to={`${to('/signin')}?mode=register`} onClick={close}>
                {t.create}
              </Link>
            </Fragment>
          )}
        </div>
        <fieldset className="profile-group">
          <legend className="profile-heading">{t.language}</legend>
          {(['auto', 'en', 'he'] as const).map((value) => (
            <label key={value} className="profile-item">
              <input
                type="radio"
                name="windom-locale"
                value={value}
                checked={pref === value}
                onChange={() => choose(value)}
              />
              <span lang={value === 'auto' ? locale : value}>{t[value]}</span>
            </label>
          ))}
          <p className="profile-status" role="status">
            {note}
          </p>
        </fieldset>
      </div>
    </div>
  );
}

function PersonGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="5.5" r="2.7" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M2.6 14c.5-2.6 2.6-4 5.4-4s4.9 1.4 5.4 4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
