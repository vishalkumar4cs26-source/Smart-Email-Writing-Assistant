import {
  EmailDraft,
  EmailLength,
  GeneratedEmailResult,
  normalizeEmailLength,
  RecipientRole,
  WritingTone,
} from '../types/email';
import { loadDraftsFromStorage, persistDraftsToStorage } from './draftStorage';
import { generateMockEmailDraft } from './mockGenerator';

export const PLANNED_BACKEND_ENDPOINTS = [
  {
    method: 'POST',
    path: '/api/drafts/generate',
    summary: 'Generate an editable email draft using server-side AI or template logic',
  },
  {
    method: 'POST',
    path: '/api/drafts',
    summary: 'Create and persist a new email draft record',
  },
  {
    method: 'GET',
    path: '/api/drafts',
    summary: 'Retrieve saved email drafts for the signed-in student or coordinator',
  },
  {
    method: 'GET',
    path: '/api/drafts/:id',
    summary: 'Fetch a single saved draft by unique ID',
  },
  {
    method: 'PUT',
    path: '/api/drafts/:id',
    summary: 'Update subject, body, or metadata of an existing saved draft',
  },
  {
    method: 'DELETE',
    path: '/api/drafts/:id',
    summary: 'Delete a saved draft by ID',
  },
] as const;

export interface GenerateDraftPayload {
  recipient_role: RecipientRole;
  purpose: string;
  tone: WritingTone;
  key_points: string;
  length: EmailLength;
  signatureName?: string;
  department?: string;
  variation?: number;
  previousBody?: string;
}

export interface CreateDraftPayload {
  owner_id?: string;
  recipient_role: RecipientRole;
  purpose: string;
  tone: WritingTone;
  key_points: string;
  length: EmailLength;
  subject: string;
  body: string;
}

export interface UpdateDraftPayload {
  recipient_role?: RecipientRole;
  purpose?: string;
  tone?: WritingTone;
  key_points?: string;
  length?: EmailLength;
  subject?: string;
  body?: string;
}

function generateDraftId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `draft-${crypto.randomUUID()}`;
  }
  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Maps to future: POST /api/drafts/generate */
export async function generateEmailDraft(
  payload: GenerateDraftPayload
): Promise<GeneratedEmailResult> {
  return generateMockEmailDraft({
    ...payload,
    length: normalizeEmailLength(payload.length),
  });
}

/** Local Demo Mode: GET /api/drafts */
export function listDrafts(): { drafts: EmailDraft[]; warning?: string } {
  return loadDraftsFromStorage();
}

/** Local Demo Mode: GET /api/drafts/:id */
export function getDraftById(id: string): EmailDraft | null {
  const { drafts } = loadDraftsFromStorage();
  return drafts.find((draft) => draft.id === id) ?? null;
}

/** Local Demo Mode: POST /api/drafts */
export function createDraft(payload: CreateDraftPayload): EmailDraft {
  const { drafts } = loadDraftsFromStorage();
  const timestamp = new Date().toISOString();

  const newDraft: EmailDraft = {
    id: generateDraftId(),
    owner_id: payload.owner_id || 'demo-student',
    recipient_role: payload.recipient_role,
    purpose: payload.purpose.trim(),
    tone: payload.tone,
    key_points: payload.key_points.trim(),
    length: normalizeEmailLength(payload.length),
    subject: payload.subject.trim(),
    body: payload.body,
    created_at: timestamp,
    updated_at: timestamp,
  };

  const nextDrafts = [newDraft, ...drafts];
  persistDraftsToStorage(nextDrafts);
  return newDraft;
}

/** Local Demo Mode: PUT /api/drafts/:id */
export function updateDraft(id: string, payload: UpdateDraftPayload): EmailDraft {
  const { drafts } = loadDraftsFromStorage();
  const index = drafts.findIndex((draft) => draft.id === id);

  if (index === -1) {
    throw new Error('The requested draft could not be found.');
  }

  const updated: EmailDraft = {
    ...drafts[index],
    ...payload,
    length: normalizeEmailLength(payload.length ?? drafts[index].length),
    updated_at: new Date().toISOString(),
  };

  const nextDrafts = [...drafts];
  nextDrafts[index] = updated;
  nextDrafts.sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );

  persistDraftsToStorage(nextDrafts);
  return updated;
}

/** Local Demo Mode: DELETE /api/drafts/:id */
export function deleteDraft(id: string): EmailDraft[] {
  const { drafts } = loadDraftsFromStorage();
  const nextDrafts = drafts.filter((draft) => draft.id !== id);
  persistDraftsToStorage(nextDrafts);
  return nextDrafts;
}
