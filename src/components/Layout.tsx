import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { STORE_URL, GITHUB_URL, CONTACT_EMAIL, AUTHOR } from '../lib/site';
import { SiteNav } from './SiteNav';
import { areaPath } from '../area/paths';
import type { Locale } from '../routes';

/** The shell's own words. */
const T: Record<
  Locale,
  Record<'skip' | 'home' | 'guide' | 'about' | 'local' | 'privacy' | 'terms' | 'accessibility', string>
> = {
  en: {
    skip: 'Skip to content',
    home: 'Home',
    guide: 'User Guide',
    about: 'About',
    local: 'Local Setup',
    privacy: 'Privacy',
    terms: 'Terms',
    accessibility: 'Accessibility',
  },
  he: {
    skip: 'דילוג לתוכן',
    home: 'דף הבית',
    guide: 'המדריך למשתמש',
    about: 'אודות',
    local: 'הרצה מקומית',
    privacy: 'פרטיות',
    terms: 'תנאי שימוש',
    accessibility: 'נגישות',
  },
};

interface LayoutProps {
  children: ReactNode;
  /** Shown as a small label above the page title on sub-pages. */
  eyebrow?: string;
  /** Page heading. Omitted on the landing page, which renders its own hero. */
  title?: string;
  /** Sits under the heading - a "last updated" line on the legal pages. */
  subtitle?: ReactNode;
  /** Landing page suppresses the back link and the header padding. */
  variant?: 'home' | 'page';
  /** Hebrew pages set this: the shell's own words, and the direction it mirrors to. */
  locale?: Locale;
}

/**
 * The single shell every page renders inside.
 *
 * The previous site copy-pasted its <head>, footer and ambient background into
 * all five pages, so a change to any of them meant five edits and usually got
 * four. The legal pages alone shared about 91% of their CSS.
 */
export function Layout({ children, eyebrow, title, subtitle, variant = 'page', locale = 'en' }: LayoutProps) {
  const t = T[locale];
  const to = (path: string) => areaPath(locale, path);
  return (
    <div dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <a className="skip-link" href="#content">
        {t.skip}
      </a>
      <div className="ambient" aria-hidden="true" />

      {/* The home page names itself so the bar can offer its Hebrew twin; the
          other pages here are not in the route table's twin pairs. */}
      <SiteNav current={variant === 'home' ? (locale === 'he' ? '/he' : '/') : undefined} locale={locale} />

      {variant === 'page' && (
        <header className="page-header">
          <div className="wrap wrap-prose">
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && <h1>{title}</h1>}
            {subtitle && <p className="updated">{subtitle}</p>}
          </div>
        </header>
      )}

      {/* `tabIndex={-1}` is what makes the skip link above actually skip.
          Chrome and Firefox move the sequential-focus starting point to a
          fragment target either way, but Safari and some assistive technology
          only do it for a focusable element: without this, focus stays on the
          skip link and the next Tab goes to the nav's brand link - straight
          back into the chrome the user just asked to skip past. Negative, so it
          takes focus from the fragment without joining the tab order itself. */}
      <main id="content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="wrap">
          {/* Router links at the clean paths. The `.html` addresses still exist,
              but only for the URLs registered outside this repo (the store
              listing, the extension's guide link) - linking to them from inside
              the site reloaded the whole document and flipped the address bar
              to the legacy shape mid-session. */}
          <nav aria-label="Footer">
            <Link to={locale === 'he' ? '/he' : '/'}>{t.home}</Link>
            <Link to={to('/guide')}>{t.guide}</Link>
            <Link to={to('/about')}>{t.about}</Link>
            <Link to={to('/local-setup')}>{t.local}</Link>
            <Link to={to('/privacy')}>{t.privacy}</Link>
            <Link to={to('/terms')}>{t.terms}</Link>
            <Link to={to('/accessibility')}>{t.accessibility}</Link>
            <a href={STORE_URL}>Chrome Web Store</a>
            <a href={GITHUB_URL}>GitHub</a>
          </nav>
          <p>
            MIT License © {new Date().getFullYear()}{' '}
            <a href={AUTHOR.url} rel="author">
              {locale === 'he' ? AUTHOR.nameHe : AUTHOR.name}
            </a>{' '}
            &nbsp;·&nbsp; <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
