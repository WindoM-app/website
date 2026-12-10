import { useEffect } from 'react';
import { Layout } from '../components/Layout';
import { Updates } from '../components/Updates';
import { Stage } from '../components/Stage';
import { Hero } from '../components/Hero';
import { Beat } from '../components/Beat';
import { Wallpapers } from '../components/Wallpapers';
import { Ambient } from '../components/Ambient';
import { GlassFilters } from '../components/GlassFilters';
import { MotionToggle, useMotionPaused } from '../components/MotionToggle';
import { useDayCycle, usePrefersReducedMotion } from '../hooks/useDayCycle';
import { DAY } from '../lib/day';
import { STORE_URL, GITHUB_URL, PROJECT_PAGE } from '../lib/site';
import { areaPath } from '../area/paths';
import type { Locale } from '../routes';
import { HOME_STRINGS, type AccentTitle } from './home/strings';
import { Link } from 'react-router';

/** `before <accent> after`, the headline shape every section here uses. */
function Accented({ title }: { title: AccentTitle }) {
  return (
    <>
      {title.before}
      <span className="gradient-text">{title.accent}</span>
      {title.after}
    </>
  );
}

/**
 * The landing page, in either language: one component, so the Hebrew page cannot
 * fall behind the English one. Words are in `home/strings.ts`; direction comes
 * from `Layout`, and the miniature tab stays left to right (see `Stage`).
 */
export function Home({ locale }: { locale: Locale }) {
  const t = HOME_STRINGS[locale];
  const to = (path: string) => areaPath(locale, path);
  const reduced = usePrefersReducedMotion();
  const [paused, toggleMotion] = useMotionPaused();
  // The cycle only runs when it is both allowed and wanted. Otherwise the stage
  // holds the visitor's real time of day, which is a complete state rather than
  // a disabled one.
  const animated = !reduced && !paused;
  const cycle = useDayCycle(animated);

  /**
   * Hide the navigation while the day-stage owns the screen.
   *
   * The stage is a full-viewport animation; a bar across the top of it is the
   * one piece of chrome that cannot be justified there. A class on `document.body`
   * rather than a store or context because `SiteNav` is rendered by `Layout`,
   * above this component in the tree - and it mirrors how the extension itself
   * drives focus mode.
   */
  useEffect(() => {
    const stage = document.getElementById('day-stage');
    if (!stage) return;

    // Fires when the stage covers the top of the viewport, which is exactly
    // when the pin takes over - no scroll listener and no measurement of our
    // own to keep in step with the CSS.
    const observer = new IntersectionObserver(
      ([entry]) => {
        document.body.classList.toggle('stage-owns-view', entry?.isIntersecting === true);
      },
      // A sliver at the very top of the viewport: the stage intersects it from
      // the moment it pins until the moment it releases.
      { rootMargin: '0px 0px -99% 0px', threshold: 0 },
    );
    observer.observe(stage);

    return () => {
      observer.disconnect();
      document.body.classList.remove('stage-owns-view');
    };
  }, []);
  const active = DAY[cycle.stage];

  return (
    <Layout variant="home" locale={locale}>
      <GlassFilters />
      <Ambient />
      <MotionToggle paused={paused} onToggle={toggleMotion} label={t.pauseMotion} />

      <Hero cycle={cycle} animated={animated} locale={locale} />

      {/* ── The stage: a working new tab, pinned while the day passes ── */}
      <section className="day-stage" id="day-stage">
        <Stage cycle={cycle} animated={animated} locale={locale} />
      </section>

      {/* ── What the stage was ─────────────────────────────────────── */}
      <section className="section intro">
        <div className="wrap">
          <p className="eyebrow reveal">{t.intro.eyebrow}</p>
          <h2 className="reveal">
            <Accented title={t.intro.title} />
          </h2>
          <p className="lede reveal">{t.intro.lede(t.stage.story[active.stage].scene)}</p>
          <div className="btn-row reveal">
            <a className="btn btn-primary" href={STORE_URL}>
              {t.intro.add}
            </a>
            <Link className="btn btn-secondary" to={to('/guide')}>
              {t.intro.guide}
            </Link>
            <Link className="btn btn-secondary" to={to('/local-setup')}>
              {t.intro.local}
            </Link>
            <a className="btn btn-secondary" href={GITHUB_URL}>
              GitHub
            </a>
          </div>
          <p className="muted hero-compat reveal">{t.intro.compat}</p>

          <Wallpapers locale={locale} />
        </div>
      </section>

      {/* ── Three beats, each one a real screenshot ────────────────── */}
      <Beat
        side="left"
        eyebrow={t.layout.eyebrow}
        title={<Accented title={t.layout.title} />}
        body={t.layout.body}
        shot="layout"
        alt={t.layout.alt}
        caption={t.layout.caption}
      />

      <Beat
        side="right"
        eyebrow={t.sidebar.eyebrow}
        title={<Accented title={t.sidebar.title} />}
        body={t.sidebar.body}
        shot="sidebar"
        alt={t.sidebar.alt}
        caption={t.sidebar.caption}
      />

      <Beat
        side="left"
        eyebrow={t.settings.eyebrow}
        title={<Accented title={t.settings.title} />}
        body={t.settings.body}
        shot="settings"
        alt={t.settings.alt}
        caption={t.settings.caption}
      />

      {/* ── Everything else ──────────────────────────────────────── */}
      {/* The day covered what you reach for. This is the rest, stated plainly
          and compactly rather than dressed up as fifteen identical cards. */}
      <section className="section" aria-labelledby="rest-heading">
        <div className="wrap">
          <span className="eyebrow reveal">{t.rest.eyebrow}</span>
          <h2 id="rest-heading" className="reveal">
            <Accented title={t.rest.title} />
          </h2>
          <ul className="index-list reveal">
            {t.rest.features.map((f) => (
              <li key={f.title}>
                <span className="index-name">{f.title}</span>
                <span className="index-detail">{f.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Install ──────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="install-heading">
        <div className="wrap">
          <span className="eyebrow reveal">{t.install.eyebrow}</span>
          <h2 id="install-heading" className="reveal">
            <Accented title={t.install.title} />
          </h2>
          <ol className="steps">
            {t.install.steps.map((step, i) => (
              <li className="panel" key={step.title}>
                <h3>{step.title}</h3>
                <p className="muted">{step.body}</p>
                {i === 0 && (
                  <a className="btn btn-primary step-cta" href={STORE_URL}>
                    {t.install.add}
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Updates locale={locale} />

      {/* ── Trust ────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="trust-heading">
        <div className="wrap">
          <h2 id="trust-heading" className="reveal">
            <Accented title={t.trust.title} />
          </h2>
          <p className="lede">{t.trust.lede}</p>
          <ul className="pill-row">
            {t.trust.pills.map((p) => (
              <li className="badge" key={p}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="faq-heading">
        <div className="wrap wrap-prose">
          <span className="eyebrow reveal">{t.faq.eyebrow}</span>
          <h2 id="faq-heading" className="reveal">
            {t.faq.title}
          </h2>
          {t.faq.items.map((item) => (
            <details className="panel faq" key={item.q}>
              <summary>{item.q}</summary>
              <p className="muted">{item.a}</p>
            </details>
          ))}
          {/* The page used to end on 'View source'. After the questions is
              where a reader who has read everything decides. */}
          <div className="btn-row closing-cta">
            <a className="btn btn-primary" href={STORE_URL}>
              {t.faq.add}
            </a>
            <Link className="btn btn-secondary" to={to('/guide')}>
              {t.faq.see}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Open source ──────────────────────────────────────────── */}
      <section className="section" aria-labelledby="oss-heading">
        <div className="wrap">
          <h2 id="oss-heading" className="reveal">
            <Accented title={t.oss.title} />
          </h2>
          <p className="lede">{t.oss.lede}</p>
          <div className="btn-row">
            <a className="btn btn-secondary" href={GITHUB_URL}>
              {t.oss.source}
            </a>
            <a className="btn btn-secondary" href={PROJECT_PAGE}>
              {t.oss.about}
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
