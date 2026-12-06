import { useState } from 'react';
import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { ApiError } from '../errors';
import { Dialog } from '../components/Dialog';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { HeartIcon, TemplateCard } from '../components/TemplateCard';
import { TemplatePreview } from '../components/TemplatePreview';
import { formatCount, messageFor, parseTags } from '../format';
import { usePaged } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { OwnTemplate } from '../types';

const NAME_MAX = 40;
const DESC_MAX = 200;

/** Your templates: rename, re-describe, re-tag, or delete. The tiles themselves are edited in WindoM. */
export function MyTemplates({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const a = t.account;
  const list = usePaged('mine', (cursor) => api.myTemplates(cursor));
  const [editing, setEditing] = useState<OwnTemplate | null>(null);
  const [deleting, setDeleting] = useState<OwnTemplate | null>(null);

  return (
    <section aria-labelledby="mine-title">
      <h2 id="mine-title" className="area-h2">
        {a.myTitle}
      </h2>

      {list.status === 'loading' && <SkeletonGrid count={3} label={t.common.loading} />}
      {list.status === 'error' && (
        <ErrorState
          title={a.myError}
          message={messageFor(list.error, locale)}
          retryLabel={t.common.retry}
          onRetry={list.retry}
        />
      )}
      {list.status === 'ready' && list.items.length === 0 && <EmptyState title={a.myTitle} body={a.myEmpty} />}

      {list.status === 'ready' && list.items.length > 0 && (
        <>
          <ul className="area-rows">
            {list.items.map((item) => (
              <li key={item.id} className="area-row">
                <TemplatePreview tiles={item.preview} locale={locale} className="area-row-preview" />
                <div className="area-row-main">
                  <Link className="area-row-name" to={areaPath(locale, `/templates/${encodeURIComponent(item.id)}`)}>
                    <bdi>{item.name}</bdi>
                  </Link>
                  <p className="area-row-meta">
                    <span className={`area-badge ${item.status === 'visible' ? 'is-ok' : 'is-warn'}`}>
                      {a.status[item.status] ?? item.status}
                    </span>
                    <span className="area-likes" aria-label={t.card.likes(item.likes)}>
                      <HeartIcon />
                      <span className="num" aria-hidden="true">
                        {formatCount(item.likes, locale)}
                      </span>
                    </span>
                  </p>
                  {item.status !== 'visible' && <p className="area-note">{a.hiddenNote}</p>}
                </div>
                <div className="area-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary area-btn"
                    disabled={item.status !== 'visible'}
                    onClick={() => setEditing(item)}
                  >
                    {t.common.edit}
                    <span className="sr-only">
                      {' '}
                      <bdi>{item.name}</bdi>
                    </span>
                  </button>
                  <button type="button" className="btn btn-danger area-btn" onClick={() => setDeleting(item)}>
                    {t.common.delete}
                    <span className="sr-only">
                      {' '}
                      <bdi>{item.name}</bdi>
                    </span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {list.next !== null && (
            <div className="area-more">
              <button
                type="button"
                className="btn btn-secondary area-btn"
                onClick={list.loadMore}
                disabled={list.loadingMore}
              >
                {list.loadingMore ? t.gallery.loadingMore : t.gallery.loadMore}
              </button>
            </div>
          )}
        </>
      )}

      {editing && (
        <EditDialog
          template={editing}
          locale={locale}
          onClose={() => setEditing(null)}
          onSaved={(next) => list.patch((items) => items.map((i) => (i.id === next.id ? next : i)))}
        />
      )}
      {deleting && (
        <DeleteDialog
          template={deleting}
          locale={locale}
          onClose={() => setDeleting(null)}
          onDeleted={(id) => list.patch((items) => items.filter((i) => i.id !== id))}
        />
      )}
    </section>
  );
}

function EditDialog({
  template,
  locale,
  onClose,
  onSaved,
}: {
  template: OwnTemplate;
  locale: Locale;
  onClose: () => void;
  onSaved: (next: OwnTemplate) => void;
}) {
  const t = STRINGS[locale];
  const a = t.account;
  const [name, setName] = useState(template.name);
  const [description, setDescription] = useState(template.description);
  const [tags, setTags] = useState(template.tags.join(', '));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent, close: () => void) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // The API replaces the whole template, so the layout is read back and sent unchanged.
      const data = await api.getTemplateData(template.id);
      const parsed = parseTags(tags);
      await api.updateTemplate(template.id, {
        name: name.trim(),
        description: description.trim(),
        tags: parsed,
        ...(template.minApp ? { minApp: template.minApp } : {}),
        template: { v: data.v, items: data.items, pinned: data.pinned, off: data.off, settings: data.settings },
      });
      onSaved({ ...template, name: name.trim(), description: description.trim(), tags: parsed });
      close();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'TEMPLATE_LOCKED') setError(a.editLocked);
      else if (err instanceof ApiError && err.status === 400) setError(a.editInvalid);
      else setError(messageFor(err, locale));
      setBusy(false);
    }
  };

  return (
    <Dialog title={a.editTitle} onClose={onClose}>
      {(close) => (
        <form className="area-form" onSubmit={(e) => void submit(e, close)}>
          <label className="area-field">
            <span>{a.fieldName}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} required />
            <small className="area-hint num">{a.count(name.length, NAME_MAX)}</small>
          </label>
          <label className="area-field">
            <span>{a.fieldDescription}</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={DESC_MAX}
              rows={3}
            />
            <small className="area-hint num">{a.count(description.length, DESC_MAX)}</small>
          </label>
          <label className="area-field">
            <span>{a.fieldTags}</span>
            <input
              dir="ltr"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby="tags-hint"
            />
            <small id="tags-hint" className="area-hint">
              {a.tagsHint}
            </small>
          </label>
          {error && (
            <p className="area-inline-error" role="alert">
              {error}
            </p>
          )}
          <div className="btn-row">
            <button type="submit" className="btn btn-primary area-btn" disabled={busy || name.trim() === ''}>
              {busy ? t.common.saving : t.common.save}
            </button>
            <button type="button" className="btn btn-secondary area-btn" onClick={close}>
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

function DeleteDialog({
  template,
  locale,
  onClose,
  onDeleted,
}: {
  template: OwnTemplate;
  locale: Locale;
  onClose: () => void;
  onDeleted: (id: string) => void;
}) {
  const t = STRINGS[locale];
  const a = t.account;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog title={a.deleteTitle} onClose={onClose}>
      {(close) => (
        <>
          <p>{a.deleteBody(template.name)}</p>
          {error && (
            <p className="area-inline-error" role="alert">
              {error}
            </p>
          )}
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-danger area-btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await api.deleteTemplate(template.id);
                  onDeleted(template.id);
                  close();
                } catch (err) {
                  setError(messageFor(err, locale));
                  setBusy(false);
                }
              }}
            >
              {a.deleteConfirm}
            </button>
            <button type="button" className="btn btn-secondary area-btn" onClick={close}>
              {t.common.cancel}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

/** Templates you have liked, as gallery cards. */
export function LikedTemplates({ locale }: { locale: Locale }) {
  const t = STRINGS[locale];
  const a = t.account;
  const list = usePaged('liked', (cursor) => api.myLikes(cursor));
  return (
    <section aria-labelledby="liked-title">
      <h2 id="liked-title" className="area-h2">
        {a.likedTitle}
      </h2>
      {list.status === 'loading' && <SkeletonGrid count={3} label={t.common.loading} />}
      {list.status === 'error' && (
        <ErrorState
          title={a.likedError}
          message={messageFor(list.error, locale)}
          retryLabel={t.common.retry}
          onRetry={list.retry}
        />
      )}
      {list.status === 'ready' && list.items.length === 0 && (
        <EmptyState title={a.likedTitle} body={a.likedEmpty}>
          <Link className="btn btn-secondary area-btn" to={areaPath(locale, '/templates')}>
            {a.browse}
          </Link>
        </EmptyState>
      )}
      {list.status === 'ready' && list.items.length > 0 && (
        <>
          <div className="area-grid">
            {list.items.map((item) => (
              <TemplateCard key={item.id} template={item} locale={locale} />
            ))}
          </div>
          {list.next !== null && (
            <div className="area-more">
              <button
                type="button"
                className="btn btn-secondary area-btn"
                onClick={list.loadMore}
                disabled={list.loadingMore}
              >
                {list.loadingMore ? t.gallery.loadingMore : t.gallery.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
