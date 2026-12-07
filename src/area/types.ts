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
  author: { name: string };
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
