import type { Locale } from '../../routes';
import { STRINGS } from '../strings';
import type { PreviewTile } from '../types';

/** The dashboard grid the API validates against: 64 columns by 36 rows. */
export const GRID_COLS = 64;
export const GRID_ROWS = 36;

/** One colour per widget family, all from the site's own tokens. */
const TILE_COLOUR: Record<string, string> = {
  clock: 'var(--accent)',
  weather: 'var(--noon)',
  links: 'var(--accent2)',
  focus: 'var(--dusk)',
  quote: 'var(--dawn)',
  todo: 'var(--ok)',
  calendar: 'var(--warn)',
  spotify: 'var(--spotify)',
  player: 'var(--spotify)',
  toptracks: 'var(--spotify)',
  finance: 'var(--code)',
  search: 'var(--muted-strong)',
  history: 'var(--muted-strong)',
  gmail: 'var(--dawn)',
  github: 'var(--muted-strong)',
};

/** Keeps a tile inside the grid, so a malformed row cannot draw outside the thumbnail. */
function clampTile(t: PreviewTile): PreviewTile | null {
  const num = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? n : NaN);
  const x = Math.max(0, num(t.x));
  const y = Math.max(0, num(t.y));
  const w = Math.min(num(t.w), GRID_COLS - x);
  const h = Math.min(num(t.h), GRID_ROWS - y);
  if ([x, y, w, h].some(Number.isNaN) || w <= 0 || h <= 0) return null;
  return { i: String(t.i), x, y, w, h };
}

/** "Clock and greeting, Weather, Tasks": each widget once, in the order the tiles come. */
export function previewLabel(tiles: PreviewTile[], locale: Locale): string {
  const names = STRINGS[locale].widgets;
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const t of tiles) {
    if (seen.has(t.i)) continue;
    seen.add(t.i);
    parts.push(names[t.i] ?? STRINGS[locale].widgetUnknown);
  }
  return STRINGS[locale].preview.name(parts);
}

interface Props {
  tiles: PreviewTile[];
  locale: Locale;
  className?: string;
}

/**
 * A layout drawn from the tiles' places alone, as pure SVG.
 *
 * The API ships only `{ i, x, y, w, h }` per tile (enough to draw this, nothing
 * the visitor did not choose to share). The picture is exposed as one image with
 * a name that lists the widgets, so a screen reader gets the content and not 20
 * anonymous rectangles. It is not mirrored in a right-to-left page: a layout is
 * physical - the clock is top-left on the dashboard it describes.
 */
export function TemplatePreview({ tiles, locale, className }: Props) {
  const drawn = tiles.map(clampTile).filter((t): t is PreviewTile => t !== null);
  const pad = 0.3;
  return (
    <svg
      className={className ? `area-preview ${className}` : 'area-preview'}
      viewBox={`0 0 ${GRID_COLS} ${GRID_ROWS}`}
      role="img"
      aria-label={previewLabel(tiles, locale)}
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      <rect className="area-preview-bg" width={GRID_COLS} height={GRID_ROWS} rx="1.6" />
      {drawn.map((t, n) => (
        <rect
          key={`${t.i}-${n}`}
          className="area-preview-tile"
          x={t.x + pad}
          y={t.y + pad}
          width={Math.max(t.w - pad * 2, 0.1)}
          height={Math.max(t.h - pad * 2, 0.1)}
          rx="1"
          style={{ ['--tile' as string]: TILE_COLOUR[t.i] ?? 'var(--muted)' }}
        />
      ))}
    </svg>
  );
}
