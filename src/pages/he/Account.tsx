import { Account as AccountPage } from '../../area/pages/Account';
import type { AccountSection } from '../../area/sections';

/** Hebrew twin of ../Account.tsx. */
export function Account({ section }: { section: AccountSection }) {
  return <AccountPage locale="he" section={section} />;
}
