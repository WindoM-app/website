import { useState } from 'react';
import type { Locale } from '../../routes';
import { api } from '../api';
import { collectionMessage, notDeployed } from '../collectionErrors';
import { CREATOR_STRINGS } from '../creatorStrings';
import { useLoad } from '../hooks';
import { STRINGS } from '../strings';
import type { OwnCollection } from '../types';
import { ActionError } from './ActionError';
import { Dialog } from './Dialog';

/** "Add to collection" for a signed-in visitor, on a card and on the template's page. */
export function AddToCollection({
  templateId,
  templateName,
  locale,
  className = '',
}: {
  templateId: string;
  templateName: string;
  locale: Locale;
  className?: string;
}) {
  const t = CREATOR_STRINGS[locale].add;
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={`btn btn-secondary area-btn ${className}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {t.button}
        <span className="sr-only">
          : <bdi>{templateName}</bdi>
        </span>
      </button>
      {open && (
        <Dialog title={t.title} onClose={() => setOpen(false)}>
          {(close) => <Chooser templateId={templateId} locale={locale} close={close} />}
        </Dialog>
      )}
    </>
  );
}

/**
 * The API has no "which of my collections hold this template", and adding is idempotent,
 * so each row starts at Add and offers Remove once it has been added here.
 */
function Chooser({ templateId, locale, close }: { templateId: string; locale: Locale; close: () => void }) {
  const t = CREATOR_STRINGS[locale];
  const common = STRINGS[locale].common;
  const mine = useLoad(async () => (await api.myCollections()).items);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [note, setNote] = useState('');
  const [name, setName] = useState('');

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNote('');
    try {
      await work();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const put = async (c: { id: string; name: string }, included: boolean) => {
    const res = await api.setCollectionItem(c.id, templateId, included);
    setAdded((a) => ({ ...a, [c.id]: res.inCollection }));
    setNote(res.inCollection ? t.add.added(c.name) : t.add.removed(c.name));
    if (mine.state.status === 'ready') {
      mine.set(mine.state.data.map((x) => (x.id === c.id ? { ...x, itemsCount: res.itemsCount } : x)));
    }
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const wanted = name.trim();
    if (!wanted) return;
    void run(async () => {
      const { id } = await api.createCollection({ name: wanted, description: '', visibility: 'public' });
      await put({ id, name: wanted }, true);
      setName('');
      mine.reload();
    });
  };

  const rows = (list: OwnCollection[]) => (
    <ul className="area-rows area-pick">
      {list.map((c) => (
        <li key={c.id} className="area-row area-row-compact">
          <div className="area-row-main">
            <span className="area-row-name">
              <bdi>{c.name}</bdi>
            </span>
            <p className="area-row-meta">
              <span>{c.visibility === 'private' ? t.mine.badgePrivate : t.mine.badgePublic}</span>
              <span>{t.collections.count(c.itemsCount)}</span>
            </p>
            {c.status !== 'visible' && <p className="area-note">{t.mine.locked}</p>}
          </div>
          <button
            type="button"
            className="btn btn-secondary area-btn"
            disabled={busy || (c.status !== 'visible' && !added[c.id])}
            onClick={() => void run(() => put(c, !added[c.id]))}
          >
            {added[c.id] ? t.add.remove : t.add.add}
            <span className="sr-only">
              {' '}
              <bdi>{c.name}</bdi>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="area-form">
      {mine.state.status === 'loading' && <p role="status">{common.loading}</p>}
      {mine.state.status === 'error' && (
        <p className="area-inline-error" role="alert">
          {notDeployed(mine.state.error) ? t.collections.unavailableTitle : collectionMessage(mine.state.error, locale)}
        </p>
      )}
      {mine.state.status === 'ready' && (
        <>
          {mine.state.data.length === 0 ? <p className="area-note">{t.add.none}</p> : rows(mine.state.data)}
          <form className="area-form area-inline-form" onSubmit={create}>
            <label className="area-field">
              <span>{t.add.newName}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} dir="auto" />
            </label>
            <button type="submit" className="btn btn-secondary area-btn" disabled={busy || !name.trim()}>
              {t.add.createAndAdd}
            </button>
          </form>
          <p className="area-note">{t.mine.privacyNote}</p>
        </>
      )}
      <p role="status">{note}</p>
      {error !== null && <ActionError error={error} locale={locale} />}
      <button type="button" className="btn btn-secondary area-btn" onClick={close}>
        {common.close}
      </button>
    </div>
  );
}
