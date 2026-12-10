import { Creator as Page } from '../area/pages/Creator';
import type { Locale } from '../routes';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function Creator({ locale }: { locale: Locale }) {
  return <Page key={locale} locale={locale} />;
}
