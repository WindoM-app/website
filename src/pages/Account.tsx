import { Account as Page } from '../area/pages/Account';
import type { Locale } from '../routes';
import type { AccountSection } from '../area/sections';

/** The page lives in src/area; this is the route component, and where the sitemap looks for it. */
export function Account({ locale, section }: { locale: Locale; section: AccountSection }) {
  return <Page key={locale} locale={locale} section={section} />;
}
