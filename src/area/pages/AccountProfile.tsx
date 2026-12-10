import { useState } from 'react';
import { Link } from 'react-router';
import type { Locale } from '../../routes';
import { api } from '../api';
import { creatorPath } from '../components/AuthorName';
import { EmptyState } from '../components/States';
import { VerifyNotice } from '../components/VerifyNotice';
import { CREATOR_STRINGS } from '../creatorStrings';
import { ApiError } from '../errors';
import { formatMonth, messageFor } from '../format';
import { STRINGS } from '../strings';
import type { MeProfile, ProfileUpdate } from '../types';

const BIO_MAX = 160;
const HANDLE = /^[a-z0-9][a-z0-9-]{1,22}[a-z0-9]$/;

/** As the server reads it: NFKC, trimmed, lowercase. */
const canonical = (raw: string) => raw.normalize('NFKC').trim().toLowerCase();

interface Props {
  locale: Locale;
  me: MeProfile;
  onProfile: (me: MeProfile) => void;
}

/** Handle, bio and the public switch, beside a live picture of what strangers get. */
export function ProfileSettings({ locale, me, onProfile }: Props) {
  const t = CREATOR_STRINGS[locale].profile;
  const [handle, setHandle] = useState(me.handle ?? '');
  const [bio, setBio] = useState(me.bio ?? '');
  const [isPublic, setPublic] = useState(me.profilePublic === true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [handleError, setHandleError] = useState('');
  const [error, setError] = useState<unknown>(null);

  // A backend without creator profiles answers /me without these fields.
  if (me.profilePublic === undefined) {
    return <EmptyState title={t.unavailableTitle} body={t.lead} />;
  }

  const wanted = canonical(handle);
  const changes: ProfileUpdate = {};
  if (wanted !== (me.handle ?? '')) changes.handle = wanted;
  if (bio.trim() !== (me.bio ?? '')) changes.bio = bio.trim();
  if (isPublic !== me.profilePublic) changes.profilePublic = isPublic;
  const dirty = Object.keys(changes).length > 0;

  const edit = () => {
    setSaved(false);
    setError(null);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    edit();
    setHandleError('');
    if (changes.handle !== undefined && (!HANDLE.test(wanted) || wanted.includes('--'))) {
      setHandleError(t.errors.INVALID_HANDLE!);
      return;
    }
    if (isPublic && !wanted) {
      setHandleError(t.errors.HANDLE_REQUIRED!);
      return;
    }
    setBusy(true);
    try {
      const next = await api.updateProfile(changes);
      onProfile(next);
      setHandle(next.handle ?? '');
      setBio(next.bio ?? '');
      setPublic(next.profilePublic === true);
      setSaved(true);
    } catch (err) {
      const known = err instanceof ApiError && err.code ? t.errors[err.code] : undefined;
      if (known) setHandleError(known);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  const unverified = error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED';
  const name = me.name && !me.name.includes('@') ? me.name : STRINGS[locale].common.anonymous;

  return (
    <section className="area-section" aria-labelledby="profile-title">
      <h2 id="profile-title" className="area-h2">
        {t.title}
      </h2>
      <p className="area-note">{t.lead}</p>
      {!me.emailVerified && <VerifyNotice locale={locale} />}
      <div className="area-profile">
        <form className="area-form" onSubmit={(e) => void save(e)} noValidate>
          <label className="area-field">
            <span>{t.handle}</span>
            <input
              value={handle}
              dir="ltr"
              maxLength={24}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={handleError !== ''}
              aria-describedby="handle-hint"
              onChange={(e) => {
                edit();
                setHandleError('');
                setHandle(e.target.value);
              }}
            />
          </label>
          <p id="handle-hint" className="area-hint">
            {t.handleHint}
            {me.handle && wanted !== me.handle && <> {t.handleChange}</>}
          </p>
          {handleError && (
            <p className="area-inline-error" role="alert">
              {handleError}
            </p>
          )}
          <label className="area-field">
            <span>{t.bio}</span>
            <textarea
              value={bio}
              dir="auto"
              rows={3}
              maxLength={BIO_MAX}
              aria-describedby="bio-count"
              onChange={(e) => {
                edit();
                setBio(e.target.value);
              }}
            />
          </label>
          <p id="bio-count" className="area-hint">
            {t.count(bio.length, BIO_MAX)}
          </p>
          <label className="area-check">
            <input
              type="checkbox"
              checked={isPublic}
              aria-describedby="public-hint"
              onChange={(e) => {
                edit();
                setPublic(e.target.checked);
              }}
            />
            <span>{t.public}</span>
          </label>
          <p id="public-hint" className="area-hint">
            {t.publicHint}
          </p>
          <button type="submit" className="btn btn-primary area-btn" disabled={busy || !dirty}>
            {t.save}
          </button>
          <p role="status">{saved ? t.saved : ''}</p>
          {unverified && <VerifyNotice locale={locale} alert />}
          {error !== null && !unverified && (
            <p className="area-inline-error" role="alert">
              {messageFor(error, locale)}
            </p>
          )}
          {me.profilePublic && me.handle && <Link to={creatorPath(locale, me.handle)}>{t.open}</Link>}
        </form>

        <section className="area-panel area-profile-preview" aria-labelledby="preview-title">
          <h3 id="preview-title">{t.preview}</h3>
          {isPublic && wanted ? (
            <>
              <p className="area-profile-name">
                <bdi>{name}</bdi>
              </p>
              <p className="area-note">
                <bdi dir="ltr">windom.app/u/{wanted}</bdi>
              </p>
              {bio.trim() && <p dir="auto">{bio.trim()}</p>}
              <p className="area-note">
                {CREATOR_STRINGS[locale].creator.joined(formatMonth(me.createdAt.slice(0, 7), locale))}
              </p>
              <p className="area-note">{t.previewOn}</p>
              <p className="area-note">{t.nameNote}</p>
            </>
          ) : (
            <p className="area-note">{t.previewOff}</p>
          )}
          <p className="area-note">{t.previewNever}</p>
        </section>
      </div>
    </section>
  );
}
