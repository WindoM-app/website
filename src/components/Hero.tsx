import { Link } from 'react-router';
import { Stage } from './Stage';
import { useTilt } from '../hooks/useTilt';
import { STORE_URL } from '../lib/site';
import { DAY } from '../lib/day';
import type { DayCycle } from '../hooks/useDayCycle';
import { areaPath } from '../area/paths';
import type { Locale } from '../routes';
import { HOME_STRINGS } from '../pages/home/strings';

interface HeroProps {
  cycle: DayCycle;
  animated: boolean;
  locale: Locale;
}

/** The specification strip. Short enough to read as a row, not a list. */
const CAPABILITIES = [
  { glyph: '◴', key: 'clock' },
  { glyph: '◌', key: 'weather' },
  { glyph: '◷', key: 'calendar' },
  { glyph: '♪', key: 'spotify' },
  { glyph: '▦', key: 'markets' },
] as const;

/**
 * The front door.
 *
 * The product bleeds off the right edge rather than sitting in a card, lit from
 * behind by the same hour it is showing - the glow takes its colour from the
 * active stage's own tint, so the page is lit by the time of day the preview
 * depicts rather than by a fixed accent.
 *
 * The preview is the real `Stage`, scaled. It cannot go stale, which matters
 * while every screenshot the site owns predates the glass rebuild.
 */
export function Hero({ cycle, animated, locale }: HeroProps) {
  const t = HOME_STRINGS[locale].hero;
  const tint = DAY[cycle.stage].tint;
  const tiltRef = useTilt<HTMLDivElement>();

  return (
    <section className="hero" aria-labelledby="hero-heading">
      {/* The light source. Its colour is the stage's own, so the hero is lit by
          the hour the preview is showing. */}
      <div className="hero-glow" style={{ background: tint }} aria-hidden="true" />

      <div className="hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">{t.eyebrow}</span>

          <h1 id="hero-heading">
            <span className="hero-line-1">{t.line1}</span>
            <span className="hero-line-2 gradient-text">{t.line2}</span>
          </h1>

          <p className="lede">{t.lede}</p>

          <div className="btn-row">
            <a className="btn btn-primary" href={STORE_URL}>
              {t.add}
            </a>
            <Link className="btn btn-secondary" to={areaPath(locale, '/guide')}>
              {t.see}
            </Link>
          </div>

          {/* A specification strip rather than loose tags: bracketed, on one
              line, read as a row of capabilities. */}
          <ul className="hero-spec" aria-label={t.specLabel}>
            {CAPABILITIES.map((c) => (
              <li key={c.key}>
                <span className="hero-spec-glyph" aria-hidden="true">
                  {c.glyph}
                </span>
                {t.capabilities[c.key]}
              </li>
            ))}
          </ul>
        </div>

        {/*
          Its own stacking and transform context, so the scaled Stage cannot
          share a 3D space with the pinned Stage further down - they are the
          same component.

          aria-hidden because it is a picture of the product: every claim it
          makes is also made in the copy beside it.
        */}
        <div className="hero-stage">
          {/* The preview and the cards lean as one object, so the tilt is
              applied here rather than to the screen alone - cards that stayed
              flat while the screen behind them turned never looked attached
              to it. */}
          <div className="hero-cluster" ref={tiltRef}>
            {/* Not `aria-hidden` as a whole any more. The Stage already hides
                each decorative part of itself, and the hero's CSS removes the
                narrative copy that would otherwise be read twice - which
                leaves the focus control as the only thing exposed here, which
                is exactly what should be. */}
            <div className="hero-preview">
              <div className="hero-preview-frame">
                <Stage cycle={cycle} animated={animated} locale={locale} interactive />
              </div>
              <span className="hero-preview-sheen" aria-hidden="true" />
            </div>

            {/* A row of three, sitting below the product and lapping over its
                bottom edge, so the cards read as floating in front of the
                image rather than captioning it. */}
            <ul className="hero-facts" aria-label={t.factsLabel}>
              {t.facts.map((f) => (
                <li key={f.title}>
                  <span className="hero-fact-stat">{f.stat}</span>
                  <strong>{f.title}</strong>
                  <span className="hero-fact-body">{f.body}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <a className="hero-cue" href="#day-stage" aria-label={t.skip}>
        <span className="hero-cue-rail" aria-hidden="true" />
      </a>
    </section>
  );
}
