import { Gallery } from '../area/pages/Gallery';
import type { Locale } from '../routes';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function Templates({ locale }: { locale: Locale }) {
  return <Gallery key={locale} locale={locale} />;
}
