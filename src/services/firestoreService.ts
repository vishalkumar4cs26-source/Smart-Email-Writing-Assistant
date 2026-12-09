import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { INITIAL_SAMPLE_DRAFTS } from '../data/sampleDrafts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  EmailDraft,
  EmailLength,
  FIELD_LIMITS,
  normalizeEmailLength,
  RecipientRole,
  StudentProfile,
  WritingTone,
} from '../types/email';

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function clampBody(value: string, maxLength: number): string {
  return value.slice(0, maxLength);
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return value;
  }
  return new Date().toISOString();
}

function createSafeDraftId(): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `draft_${crypto.randomUUID().replace(/-/g, '')}`
      : `draft_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return raw.slice(0, FIELD_LIMITS.idMaxLength);
}

export async function fetchFirestoreProfile(
  uid: string,
  fallbackName: string
): Promise<StudentProfile> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      return {
        name: typeof data.name === 'string' ? data.name : fallbackName,
        roleLabel:
          typeof data.roleLabel === 'string' ? data.roleLabel : 'Student Account',
        department: typeof data.department === 'string' ? data.department : '',
        signatureName:
          typeof data.signatureName === 'string' ? data.signatureName : fallbackName,
        defaultLength: normalizeEmailLength(data.defaultLength),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const initialProfile: StudentProfile = {
    name: clampString(fallbackName || 'Student', FIELD_LIMITS.nameMaxLength) || 'Student',
    roleLabel: 'Student Account',
    department: '',
    signatureName:
      clampString(fallbackName || 'Student', FIELD_LIMITS.signatureNameMaxLength) ||
      'Student',
    defaultLength: 'Medium',
  };

  try {
    await setDoc(doc(db, 'users', uid), {
      uid,
      name: initialProfile.name,
      roleLabel: initialProfile.roleLabel,
      department: initialProfile.department,
      signatureName: initialProfile.signatureName,
      defaultLength: initialProfile.defaultLength,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return initialProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveFirestoreProfile(
  uid: string,
  profile: StudentProfile
): Promise<StudentProfile> {
  const path = `users/${uid}`;
  const sanitized: StudentProfile = {
    name: clampString(profile.name || 'Student', FIELD_LIMITS.nameMaxLength) || 'Student',
    roleLabel:
      clampString(profile.roleLabel || 'Student Account', FIELD_LIMITS.roleLabelMaxLength) ||
      'Student Account',
    department: clampString(profile.department || '', FIELD_LIMITS.departmentMaxLength),
    signatureName:
      clampString(
        profile.signatureName || profile.name || 'Student',
        FIELD_LIMITS.signatureNameMaxLength
      ) || 'Student',
    defaultLength: normalizeEmailLength(profile.defaultLength),
  };

  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: sanitized.name,
        roleLabel: sanitized.roleLabel,
        department: sanitized.department,
        signatureName: sanitized.signatureName,
        defaultLength: sanitized.defaultLength,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        name: sanitized.name,
        roleLabel: sanitized.roleLabel,
        department: sanitized.department,
        signatureName: sanitized.signatureName,
        defaultLength: sanitized.defaultLength,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFirestoreDrafts(uid: string): Promise<EmailDraft[]> {
  const path = 'drafts';
  try {
    const q = query(
      collection(db, path),
      where('owner_id', '==', uid),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const items: EmailDraft[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        owner_id: String(data.owner_id ?? uid),
        recipient_role: data.recipient_role as RecipientRole,
        purpose: String(data.purpose ?? ''),
        tone: data.tone as WritingTone,
        key_points: String(data.key_points ?? ''),
        length: normalizeEmailLength(data.length),
        subject: String(data.subject ?? ''),
        body: String(data.body ?? ''),
        created_at: timestampToIso(data.createdAt),
        updated_at: timestampToIso(data.updatedAt),
      };
    });

    items.sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface SaveCloudDraftPayload {
  recipient_role: RecipientRole;
  purpose: string;
  tone: WritingTone;
  key_points: string;
  length: EmailLength;
  subject: string;
  body: string;
}

export async function createFirestoreDraft(
  uid: string,
  payload: SaveCloudDraftPayload
): Promise<EmailDraft> {
  const draftId = createSafeDraftId();
  const path = `drafts/${draftId}`;
  const cleanPurpose =
    clampString(payload.purpose, FIELD_LIMITS.purposeMaxLength) || 'General email draft';
  const cleanKeyPoints = clampString(payload.key_points, FIELD_LIMITS.keyPointsMaxLength);
  const cleanSubject = clampString(payload.subject, FIELD_LIMITS.subjectMaxLength);
  const cleanBody = clampBody(payload.body, FIELD_LIMITS.bodyMaxLength);
  const cleanLength = normalizeEmailLength(payload.length);

  try {
    await setDoc(doc(db, 'drafts', draftId), {
      owner_id: uid,
      recipient_role: payload.recipient_role,
      purpose: cleanPurpose,
      tone: payload.tone,
      key_points: cleanKeyPoints,
      length: cleanLength,
      subject: cleanSubject,
      body: cleanBody,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const nowIso = new Date().toISOString();
    return {
      id: draftId,
      owner_id: uid,
      recipient_role: payload.recipient_role,
      purpose: cleanPurpose,
      tone: payload.tone,
      key_points: cleanKeyPoints,
      length: cleanLength,
      subject: cleanSubject,
      body: cleanBody,
      created_at: nowIso,
      updated_at: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreDraft(
  uid: string,
  draftId: string,
  payload: SaveCloudDraftPayload,
  createdAtIso: string
): Promise<EmailDraft> {
  const path = `drafts/${draftId}`;
  const cleanPurpose =
    clampString(payload.purpose, FIELD_LIMITS.purposeMaxLength) || 'General email draft';
  const cleanKeyPoints = clampString(payload.key_points, FIELD_LIMITS.keyPointsMaxLength);
  const cleanSubject = clampString(payload.subject, FIELD_LIMITS.subjectMaxLength);
  const cleanBody = clampBody(payload.body, FIELD_LIMITS.bodyMaxLength);
  const cleanLength = normalizeEmailLength(payload.length);

  try {
    await updateDoc(doc(db, 'drafts', draftId), {
      recipient_role: payload.recipient_role,
      purpose: cleanPurpose,
      tone: payload.tone,
      key_points: cleanKeyPoints,
      length: cleanLength,
      subject: cleanSubject,
      body: cleanBody,
      updatedAt: serverTimestamp(),
    });

    return {
      id: draftId,
      owner_id: uid,
      recipient_role: payload.recipient_role,
      purpose: cleanPurpose,
      tone: payload.tone,
      key_points: cleanKeyPoints,
      length: cleanLength,
      subject: cleanSubject,
      body: cleanBody,
      created_at: createdAtIso,
      updated_at: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreDraft(draftId: string): Promise<void> {
  const path = `drafts/${draftId}`;
  try {
    await deleteDoc(doc(db, 'drafts', draftId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleDraftsToFirestore(
  uid: string,
  signatureName: string
): Promise<EmailDraft[]> {
  const created: EmailDraft[] = [];
  for (const sample of INITIAL_SAMPLE_DRAFTS) {
    const personalizedBody = sample.body.replaceAll('Alex Rivera', signatureName || 'Student');
    const saved = await createFirestoreDraft(uid, {
      recipient_role: sample.recipient_role,
      purpose: sample.purpose,
      tone: sample.tone,
      key_points: sample.key_points,
      length: sample.length,
      subject: sample.subject,
      body: personalizedBody,
    });
    created.push(saved);
  }
  return created;
}
