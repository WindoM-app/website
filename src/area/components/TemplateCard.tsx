import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { formatCount } from '../format';
import { useAuthStatus } from '../hooks';
import { STRINGS } from '../strings';
import type { TemplateSummary } from '../types';
import { areaPath } from '../paths';
import { AddToCollection } from './AddToCollection';
import { AuthorName } from './AuthorName';
import { TemplatePreview } from './TemplatePreview';

/**
 * One template in the gallery.
 *
 * The whole card is one link (the name's link stretches over it), so it is a large
 * target; the creator link and "Add to collection" sit above that stretched area. Names and authors are user
 * text: rendered as text, inside `<bdi>` so an English name in a Hebrew page (or
 * the reverse) keeps its own direction and cannot reorder its neighbours.
 */
export function TemplateCard({ template, locale }: { template: TemplateSummary; locale: Locale }) {
  const t = STRINGS[locale];
  const authed = useAuthStatus() === 'authed';
  return (
    <article className="area-card">
      <TemplatePreview tiles={template.preview} locale={locale} className="area-card-preview" />
      <div className="area-card-body">
        <h3 className="area-card-title">
          <Link to={areaPath(locale, `/templates/${encodeURIComponent(template.id)}`)} className="area-card-link">
            <bdi>{template.name}</bdi>
          </Link>
        </h3>
        <p className="area-card-meta">
          <span className="area-card-author">
            {t.common.by} <AuthorName name={template.author.name} handle={template.author.handle} locale={locale} />
          </span>
          <span className="area-likes" aria-label={t.card.likes(template.likes)}>
            <HeartIcon />
            <span className="num" aria-hidden="true">
              {formatCount(template.likes, locale)}
            </span>
          </span>
        </p>
        {template.tags.length > 0 && (
          <ul className="area-tags" aria-label={t.detail.tags}>
            {template.tags.slice(0, 3).map((tag) => (
              <li key={tag} className="area-tag">
                <bdi>{tag}</bdi>
              </li>
            ))}
          </ul>
        )}
        {authed && (
          <AddToCollection
            templateId={template.id}
            templateName={template.name}
            locale={locale}
            className="area-card-collect"
          />
        )}
      </div>
    </article>
  );
}

export function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg className="area-heart" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.5 1.1 4.4 2.5.9-1.4 2.4-2.5 4.4-2.5 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
