import { describe, expect, it } from 'vitest';
import { HOME_STRINGS } from './strings';

/**
 * The shape of a dictionary: every key path, with list lengths. `HomeStrings` already
 * fails the build on a missing key; this also catches a list one entry short.
 */
function shape(value: unknown, path = ''): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}.${i}`))];
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [`${path}:${typeof value}`];
}

/** DAY, which English reads its story from, carries more than the three strings used. */
const picked = (locale: 'en' | 'he') => {
  const { stage, ...rest } = HOME_STRINGS[locale];
  const story = Object.fromEntries(
    Object.entries(stage.story).map(([k, v]) => [k, { scene: v.scene, headline: v.headline, body: v.body }]),
  );
  return { ...rest, stage: { ...stage, story } };
};

describe('home dictionaries', () => {
  it('have the same keys and list lengths in both languages', () => {
    expect(shape(picked('he')).sort()).toEqual(shape(picked('en')).sort());
  });

  it('leave nothing empty', () => {
    for (const locale of ['en', 'he'] as const) expect(JSON.stringify(picked(locale))).not.toContain('""');
  });
});
