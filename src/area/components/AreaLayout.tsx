import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { SiteNav } from '../../components/SiteNav';
import { AUTHOR, CONTACT_EMAIL, GITHUB_URL, STORE_URL } from '../../lib/site';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';

interface Props {
  locale: Locale;
  /** The page's own path, for the language switch and the nav's current marker. */
  path: string;
  /** Which area section to mark in the sub-navigation. */
  section?: 'templates' | 'account';
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
}

/**
 * The shell of the community pages: the site bar, a two-link area navigation, the
 * page header, and the footer in the page's language. Hebrew sets `dir="rtl"` on
 * the wrapper, so every logical property below it mirrors.
 */
export function AreaLayout({ locale, path, section, eyebrow, title, lede, children }: Props) {
  const t = STRINGS[locale];
  const dir = locale === 'he' ? 'rtl' : 'ltr';
  const to = (p: string) => areaPath(locale, p);
  return (
    <div dir={dir} lang={locale} className="area">
      <a className="skip-link" href="#content">
        {t.area.skip}
      </a>
      <div className="ambient" aria-hidden="true" />
      <SiteNav current={path} locale={locale} />

      <header className="page-header area-header">
        <div className="wrap area-wrap">
          <nav className="area-subnav" aria-label={t.area.nav}>
            <Link to={to('/templates')} aria-current={section === 'templates' ? 'page' : undefined}>
              {t.area.templates}
            </Link>
            <Link to={to('/account')} aria-current={section === 'account' ? 'page' : undefined}>
              {t.area.account}
            </Link>
          </nav>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className="area-title">{title}</h1>
          {lede && <p className="lede">{lede}</p>}
        </div>
      </header>

      <main id="content" tabIndex={-1} className="area-main">
        <div className="wrap area-wrap">{children}</div>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <nav aria-label="Footer">
            <Link to={locale === 'he' ? '/he' : '/'}>{t.footer.home}</Link>
            <Link to={to('/guide')}>{t.footer.guide}</Link>
            <Link to={to('/about')}>{t.footer.about}</Link>
            <Link to={to('/privacy')}>{t.footer.privacy}</Link>
            <Link to={to('/terms')}>{t.footer.terms}</Link>
            <Link to={to('/accessibility')}>{t.footer.accessibility}</Link>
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
