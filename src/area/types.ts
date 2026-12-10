/** Shapes of the WindoM API the community area reads (docs/community-templates-api.md in the product repo). */

export interface PreviewTile {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TemplateSummary {
  id: string;
  name: string;
  description: string;
  tags: string[];
  v: number;
  minApp: string | null;
  likes: number;
  /** `handle` is non-null only while the creator's profile is public; the name then links to `/u/<handle>`. */
  author: { name: string; handle?: string | null };
  preview: PreviewTile[];
  createdAt: string;
  updatedAt: string;
}

export interface TemplateDetail extends TemplateSummary {
  pinned?: string[];
  off?: string[];
}

export interface OwnTemplate extends TemplateSummary {
  status: 'visible' | 'hidden' | 'removed';
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export type Sort = 'new' | 'top';

/** Every order the API knows. The gallery offers `Sort`; the hub also asks for trending. */
export type ListSort = Sort | 'trending';

export interface TagCount {
  tag: string;
  count: number;
}

export interface CollectionSummary {
  id: string;
  name: string;
  description: string;
  visibility: 'public' | 'private';
  itemsCount: number;
  owner: { name: string; handle: string | null };
  createdAt: string;
  updatedAt: string;
}

/** Your own collection, with its moderation status. */
export interface OwnCollection extends CollectionSummary {
  status: 'visible' | 'hidden' | 'removed';
}

export interface CollectionDetail extends CollectionSummary {
  items: TemplateSummary[];
}

export interface CollectionInput {
  name: string;
  description: string;
  visibility: 'public' | 'private';
}

export interface CreatorProfile {
  handle: string;
  name: string;
  bio: string;
  /** `YYYY-MM`. */
  joined: string;
  totals: { templates: number; likes: number; collections: number };
  templates: Page<TemplateSummary>;
}

export interface ProfileUpdate {
  handle?: string;
  bio?: string;
  profilePublic?: boolean;
}

/** The `SavedTemplate` the extension applies. */
export interface TemplateData {
  v: number;
  id?: string;
  name?: string;
  items: PreviewTile[];
  pinned?: string[];
  off?: string[];
  settings?: Record<string, unknown>;
}

export interface MeProfile {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  hasPassword: boolean;
  emailVerified: boolean;
  /** Absent on a backend without creator profiles. */
  handle?: string | null;
  bio?: string;
  profilePublic?: boolean;
}

export interface SessionInfo {
  id: string;
  deviceId: string;
  device: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  renewalCount: number;
  current: boolean;
}

export interface ActivityEvent {
  action: string;
  createdAt: string;
  device: string | null;
  sessionId: string | null;
}

export type ReportReason = 'spam' | 'offensive' | 'broken' | 'other';

export interface EditBody {
  name: string;
  description: string;
  tags: string[];
  minApp?: string;
  template: Omit<TemplateData, 'id' | 'name'>;
}
