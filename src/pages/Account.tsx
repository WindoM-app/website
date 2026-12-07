import { Account as AccountPage } from '../area/pages/Account';
import type { AccountSection } from '../area/sections';

/** The page itself lives in src/area; this file is where the route table and the sitemap look for it. */
export function Account({ section }: { section: AccountSection }) {
  return <AccountPage locale="en" section={section} />;
}
