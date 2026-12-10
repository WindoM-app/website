import { Collections as Page } from '../area/pages/Collections';
import type { Locale } from '../routes';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function Collections({ locale }: { locale: Locale }) {
  return <Page key={locale} locale={locale} />;
}
