import { CollectionPage } from '../area/pages/CollectionPage';
import type { Locale } from '../routes';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function CollectionDetail({ locale }: { locale: Locale }) {
  return <CollectionPage key={locale} locale={locale} />;
}
