import { Detail } from '../area/pages/Detail';
import type { Locale } from '../routes';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function TemplateDetail({ locale }: { locale: Locale }) {
  return <Detail key={locale} locale={locale} />;
}
