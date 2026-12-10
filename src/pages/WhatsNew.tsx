import { WhatsNew as Page } from '../area/pages/WhatsNew';
import type { Locale } from '../routes';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function WhatsNew({ locale }: { locale: Locale }) {
  return <Page key={locale} locale={locale} />;
}
