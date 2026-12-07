import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { ACCOUNT_SECTIONS, accountPath, type AccountSection } from '../sections';
import { STRINGS } from '../strings';

/**
 * The hub's section list: a left rail on wide screens, a scrolling tab strip on narrow ones
 * (the same markup, CSS decides). Real links, so each section has its own URL, the back
 * button works, and the current one is marked with `aria-current`. The last entry is a
 * placeholder for settings that are not built yet; it is text, not a link.
 */
export function AccountRail({ locale, section }: { locale: Locale; section: AccountSection }) {
  const a = STRINGS[locale].account;
  const labels: Record<AccountSection, string> = {
    overview: a.tabOverview,
    profile: a.tabProfile,
    templates: a.tabTemplates,
    collections: a.tabCollections,
    liked: a.tabLiked,
    sessions: a.tabSessions,
    activity: a.tabActivity,
    data: a.tabData,
  };
  return (
    <nav className="account-rail" aria-label={a.sections}>
      <ul>
        {ACCOUNT_SECTIONS.map((s) => (
          <li key={s}>
            <Link to={accountPath(locale, s)} aria-current={s === section ? 'page' : undefined}>
              {labels[s]}
            </Link>
          </li>
        ))}
        <li className="account-rail-soon">
          <span>{a.soonTab}</span>
          <small>{a.soonBadge}</small>
        </li>
      </ul>
    </nav>
  );
}
