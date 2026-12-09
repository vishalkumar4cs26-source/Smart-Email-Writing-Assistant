export type PageId = 'dashboard' | 'compose' | 'editor' | 'saved' | 'tips' | 'about';

export type RecipientRole =
  | 'Professor'
  | 'Faculty Member'
  | 'Head of Department'
  | 'College Administrator'
  | 'Club Coordinator'
  | 'Student'
  | 'External Organization'
  | 'Other';

export type WritingTone =
  | 'Formal'
  | 'Polite'
  | 'Friendly'
  | 'Professional'
  | 'Persuasive';

export type EmailLength = 'Moderate' | 'Medium' | 'Large';

export const RECIPIENT_ROLES: RecipientRole[] = [
  'Professor',
  'Faculty Member',
  'Head of Department',
  'College Administrator',
  'Club Coordinator',
  'Student',
  'External Organization',
  'Other',
];

export const WRITING_TONES: WritingTone[] = [
  'Formal',
  'Polite',
  'Friendly',
  'Professional',
  'Persuasive',
];

export const EMAIL_LENGTHS: EmailLength[] = ['Moderate', 'Medium', 'Large'];

/**
 * Synchronized validation limits matching firebase-blueprint.json & firestore.rules.
 */
export const FIELD_LIMITS = {
  idMaxLength: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  nameMaxLength: 100,
  roleLabelMaxLength: 60,
  departmentMaxLength: 140,
  signatureNameMaxLength: 100,
  purposeMaxLength: 500,
  keyPointsMaxLength: 2000,
  subjectMaxLength: 200,
  bodyMaxLength: 15000,
} as const;

export function normalizeEmailLength(raw: unknown): EmailLength {
  if (raw === 'Moderate' || raw === 'Medium' || raw === 'Large') {
    return raw;
  }
  if (raw === 'Short') return 'Moderate';
  if (raw === 'Detailed') return 'Large';
  return 'Medium';
}

export interface EmailDraft {
  id: string;
  owner_id: string;
  recipient_role: RecipientRole;
  purpose: string;
  tone: WritingTone;
  key_points: string;
  length: EmailLength;
  subject: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface ComposeFormInput {
  recipient_role: RecipientRole | '';
  purpose: string;
  tone: WritingTone | '';
  key_points: string;
  length: EmailLength;
}

export interface GeneratedEmailResult {
  subject: string;
  body: string;
  generated_by: 'mock-generator' | 'backend-api';
  variationUsed: number;
}

export interface StudentProfile {
  name: string;
  roleLabel: string;
  department: string;
  signatureName: string;
  defaultLength: EmailLength;
}

export interface AuthSession {
  mode: 'firebase' | 'guest';
  uid: string;
  email: string | null;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface ActivityNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}
