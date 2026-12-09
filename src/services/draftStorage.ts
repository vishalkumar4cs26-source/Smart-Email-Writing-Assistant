import { DEFAULT_STUDENT_PROFILE, INITIAL_SAMPLE_DRAFTS } from '../data/sampleDrafts';
import { EmailDraft, normalizeEmailLength, StudentProfile } from '../types/email';

/**
 * LOCAL STORAGE PERSISTENCE LAYER (Guest Demo Mode)
 * -------------------------------------------------------------------------
 * Used when a user chooses Guest Demo Mode without signing into Google.
 */

const DRAFTS_STORAGE_KEY = 'smart_email_assistant_drafts_v1';
const INIT_FLAG_KEY = 'smart_email_assistant_initialized_v1';
const PROFILE_STORAGE_KEY = 'smart_email_assistant_profile_v1';

export class StorageAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageAccessError';
  }
}

function isValidDraft(item: unknown): item is EmailDraft {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.recipient_role === 'string' &&
    typeof candidate.purpose === 'string' &&
    typeof candidate.tone === 'string' &&
    typeof candidate.subject === 'string' &&
    typeof candidate.body === 'string' &&
    typeof candidate.updated_at === 'string'
  );
}

function sortByUpdatedDesc(drafts: EmailDraft[]): EmailDraft[] {
  return [...drafts].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
}

export function loadDraftsFromStorage(): { drafts: EmailDraft[]; warning?: string } {
  try {
    const initialized = window.localStorage.getItem(INIT_FLAG_KEY);
    const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);

    if (!initialized && raw === null) {
      window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_DRAFTS));
      window.localStorage.setItem(INIT_FLAG_KEY, 'true');
      return { drafts: sortByUpdatedDesc(INITIAL_SAMPLE_DRAFTS) };
    }

    if (!raw) {
      return { drafts: [] };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        drafts: [],
        warning: 'Saved drafts data looked corrupted and was safely reset.',
      };
    }

    const validDrafts = parsed.filter(isValidDraft).map((draft) => ({
      ...draft,
      owner_id: draft.owner_id || 'demo-student',
      key_points: draft.key_points ?? '',
      length: normalizeEmailLength(draft.length),
      created_at: draft.created_at || draft.updated_at,
    }));

    return { drafts: sortByUpdatedDesc(validDrafts) };
  } catch {
    return {
      drafts: sortByUpdatedDesc(INITIAL_SAMPLE_DRAFTS),
      warning:
        'Browser storage is unavailable right now. Changes will work during this session but may not persist after refresh.',
    };
  }
}

export function persistDraftsToStorage(drafts: EmailDraft[]): void {
  try {
    window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    window.localStorage.setItem(INIT_FLAG_KEY, 'true');
  } catch {
    throw new StorageAccessError(
      'Unable to save to your browser storage. Check if storage is full or private browsing restrictions are active.'
    );
  }
}

export function resetDemoDraftsInStorage(): EmailDraft[] {
  const seeded = sortByUpdatedDesc(INITIAL_SAMPLE_DRAFTS);
  persistDraftsToStorage(seeded);
  return seeded;
}

export function loadProfileFromStorage(): StudentProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_STUDENT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    return {
      ...DEFAULT_STUDENT_PROFILE,
      ...parsed,
      defaultLength: normalizeEmailLength(parsed.defaultLength),
    };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

export function saveProfileToStorage(profile: StudentProfile): void {
  try {
    window.localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({
        ...profile,
        defaultLength: normalizeEmailLength(profile.defaultLength),
      })
    );
  } catch {
    throw new StorageAccessError('Unable to save profile settings to browser storage.');
  }
}
