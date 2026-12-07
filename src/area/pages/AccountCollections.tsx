import { useState } from 'react';
import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { notDeployed } from '../collectionErrors';
import { ActionError } from '../components/ActionError';
import { collectionPath } from '../components/CollectionCard';
import { Dialog } from '../components/Dialog';
import { LoadMore } from '../components/LoadMore';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { TemplatePreview } from '../components/TemplatePreview';
import { CREATOR_STRINGS } from '../creatorStrings';
import { messageFor } from '../format';
import { useLoad, usePaged } from '../hooks';
import { areaPath } from '../paths';
import { STRINGS } from '../strings';
import type { CollectionInput, OwnCollection } from '../types';

/**
 * Your collections: make, rename, delete, and take templates out. There is no reordering:
 * the API keeps the order templates were added in.
 */
export function MyCollections({ locale }: { locale: Locale }) {
  const t = CREATOR_STRINGS[locale].mine;
  const c = CREATOR_STRINGS[locale].collections;
  const common = STRINGS[locale].common;
  const list = usePaged('collections', (cursor) => api.myCollections(cursor));
  /** `'new'`, a collection being edited, or nothing. */
  const [editing, setEditing] = useState<OwnCollection | 'new' | null>(null);
  const [deleting, setDeleting] = useState<OwnCollection | null>(null);

  return (
    <section aria-labelledby="collections-title">
      <h2 id="collections-title" className="area-h2">
        {t.title}
      </h2>
      {list.status === 'loading' && <SkeletonGrid count={2} label={common.loading} />}
      {list.status === 'error' &&
        (notDeployed(list.error) ? (
          <EmptyState title={c.unavailableTitle} body={c.unavailableBody} />
        ) : (
          <ErrorState
            title={t.errorTitle}
            message={messageFor(list.error, locale)}
            retryLabel={common.retry}
            onRetry={list.retry}
          />
        ))}
      {list.status === 'ready' && (
        <>
          <p className="area-note">{t.lead}</p>
          <button type="button" className="btn btn-primary area-btn" onClick={() => setEditing('new')}>
            {t.create}
          </button>
          {list.items.length === 0 ? (
            <p className="area-note">{t.empty}</p>
          ) : (
            <ul className="area-rows">
              {list.items.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  locale={locale}
                  onEdit={() => setEditing(item)}
                  onDelete={() => setDeleting(item)}
                  onCount={(n) =>
                    list.patch((items) => items.map((i) => (i.id === item.id ? { ...i, itemsCount: n } : i)))
                  }
                />
              ))}
            </ul>
          )}
          <LoadMore list={list} locale={locale} />
        </>
      )}

      {editing && (
        <Dialog title={editing === 'new' ? t.createTitle : t.editTitle} onClose={() => setEditing(null)}>
          {(close) => (
            <CollectionForm
              locale={locale}
              initial={editing === 'new' ? null : editing}
              close={close}
              onSaved={(input) => {
                if (editing === 'new') list.retry();
                else list.patch((items) => items.map((i) => (i.id === editing.id ? { ...i, ...input } : i)));
              }}
            />
          )}
        </Dialog>
      )}
      {deleting && (
        <Dialog title={t.deleteTitle} onClose={() => setDeleting(null)}>
          {(close) => (
            <DeleteForm
              locale={locale}
              item={deleting}
              close={close}
              onDeleted={() => list.patch((items) => items.filter((i) => i.id !== deleting.id))}
            />
          )}
        </Dialog>
      )}
    </section>
  );
}

function Row({
  item,
  locale,
  onEdit,
  onDelete,
  onCount,
}: {
  item: OwnCollection;
  locale: Locale;
  onEdit: () => void;
  onDelete: () => void;
  onCount: (n: number) => void;
}) {
  const t = CREATOR_STRINGS[locale].mine;
  const common = STRINGS[locale].common;
  const [open, setOpen] = useState(false);
  const name = (
    <span className="sr-only">
      {' '}
      <bdi>{item.name}</bdi>
    </span>
  );
  const locked = item.status !== 'visible';
  return (
    <li className="area-row area-row-collection">
      <div className="area-row-main">
        <h3 className="area-row-name">
          <bdi>{item.name}</bdi>
        </h3>
        {item.description && (
          <p className="area-note" dir="auto">
            {item.description}
          </p>
        )}
        <p className="area-row-meta">
          <span className="area-badge">{item.visibility === 'private' ? t.badgePrivate : t.badgePublic}</span>
          <span>{CREATOR_STRINGS[locale].collections.count(item.itemsCount)}</span>
          {item.visibility === 'public' && !locked && item.itemsCount > 0 && (
            <Link to={collectionPath(locale, item.id)}>
              {t.view}
              {name}
            </Link>
          )}
        </p>
        {locked && <p className="area-note">{t.locked}</p>}
      </div>
      <div className="area-row-actions">
        <button
          type="button"
          className="btn btn-secondary area-btn"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? t.hide : t.show}
          {name}
        </button>
        <button type="button" className="btn btn-secondary area-btn" disabled={locked} onClick={onEdit}>
          {common.edit}
          {name}
        </button>
        <button type="button" className="btn btn-danger area-btn" onClick={onDelete}>
          {common.delete}
          {name}
        </button>
      </div>
      {open && <Items id={item.id} locale={locale} onCount={onCount} />}
    </li>
  );
}

function Items({ id, locale, onCount }: { id: string; locale: Locale; onCount: (n: number) => void }) {
  const t = CREATOR_STRINGS[locale].mine;
  const common = STRINGS[locale].common;
  const load = useLoad(async () => (await api.myCollection(id)).items);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const state = load.state;

  if (state.status === 'loading') return <p role="status">{common.loading}</p>;
  if (state.status === 'error') return <ActionError error={state.error} locale={locale} />;

  const remove = async (tid: string) => {
    setBusy(tid);
    setError(null);
    try {
      const res = await api.setCollectionItem(id, tid, false);
      load.set(state.data.filter((i) => i.id !== tid));
      onCount(res.itemsCount);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="area-items">
      {state.data.length === 0 && <p className="area-note">{t.itemsEmpty}</p>}
      <ul className="area-rows">
        {state.data.map((item) => (
          <li key={item.id} className="area-row area-row-item">
            <TemplatePreview tiles={item.preview} locale={locale} className="area-row-preview" />
            <div className="area-row-main">
              <Link className="area-row-name" to={areaPath(locale, `/templates/${encodeURIComponent(item.id)}`)}>
                <bdi>{item.name}</bdi>
              </Link>
            </div>
            <button
              type="button"
              className="btn btn-secondary area-btn"
              disabled={busy === item.id}
              onClick={() => void remove(item.id)}
            >
              {t.remove}
              <span className="sr-only">
                {' '}
                <bdi>{item.name}</bdi>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {error !== null && <ActionError error={error} locale={locale} />}
    </div>
  );
}

function CollectionForm({
  locale,
  initial,
  close,
  onSaved,
}: {
  locale: Locale;
  initial: OwnCollection | null;
  close: () => void;
  onSaved: (input: CollectionInput) => void;
}) {
  const t = CREATOR_STRINGS[locale].mine;
  const common = STRINGS[locale].common;
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [isPrivate, setPrivate] = useState(initial?.visibility === 'private');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input: CollectionInput = {
      name: name.trim(),
      description: description.trim(),
      visibility: isPrivate ? 'private' : 'public',
    };
    if (!input.name) return;
    setBusy(true);
    setError(null);
    try {
      if (initial) await api.updateCollection(initial.id, input);
      else await api.createCollection(input);
      onSaved(input);
      close();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <form className="area-form" onSubmit={(e) => void submit(e)}>
      <label className="area-field">
        <span>{t.name}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required dir="auto" />
      </label>
      <label className="area-field">
        <span>{t.description}</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={200}
          rows={3}
          dir="auto"
        />
      </label>
      <label className="area-check">
        <input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} />
        <span>{t.private}</span>
      </label>
      <p className="area-note">{t.privacyNote}</p>
      {error !== null && <ActionError error={error} locale={locale} />}
      <div className="btn-row">
        <button type="submit" className="btn btn-primary area-btn" disabled={busy || !name.trim()}>
          {initial ? common.save : t.createButton}
        </button>
        <button type="button" className="btn btn-secondary area-btn" onClick={close}>
          {common.cancel}
        </button>
      </div>
    </form>
  );
}

function DeleteForm({
  locale,
  item,
  close,
  onDeleted,
}: {
  locale: Locale;
  item: OwnCollection;
  close: () => void;
  onDeleted: () => void;
}) {
  const t = CREATOR_STRINGS[locale].mine;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.deleteCollection(item.id);
      onDeleted();
      close();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="area-form">
      <p>{t.deleteBody(item.name)}</p>
      {error !== null && <ActionError error={error} locale={locale} />}
      <div className="btn-row">
        <button type="button" className="btn btn-danger area-btn" disabled={busy} onClick={() => void confirm()}>
          {t.deleteConfirm}
        </button>
        <button type="button" className="btn btn-secondary area-btn" onClick={close}>
          {STRINGS[locale].common.cancel}
        </button>
      </div>
    </div>
  );
}
