/**
 * Security Rules Verification Suite (Phase 0 TDD Specification)
 * Verifies the "Dirty Dozen" adversarial payloads defined in security_spec.md
 * against firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on /drafts/{draftId}',
    path: '/drafts/draft-1',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user PII read on /users/{userId}',
    path: '/users/victim-uid',
    operation: 'get',
    auth: { uid: 'attacker-uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket list scraping on /users',
    path: '/users',
    operation: 'list',
    auth: { uid: 'attacker-uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing: create draft under another owner_id',
    path: '/drafts/draft-spoof',
    operation: 'create',
    auth: { uid: 'attacker-uid', email_verified: true },
    payload: {
      owner_id: 'victim-uid',
      recipient_role: 'Professor',
      purpose: 'Spoofed draft',
      tone: 'Polite',
      key_points: '',
      length: 'Medium',
      subject: 'Spoof',
      body: 'Spoofed content',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified email account attempting draft write',
    path: '/drafts/draft-unverified',
    operation: 'create',
    auth: { uid: 'unverified-uid', email_verified: false },
    payload: {
      owner_id: 'unverified-uid',
      recipient_role: 'Professor',
      purpose: 'Extension request',
      tone: 'Polite',
      key_points: '',
      length: 'Moderate',
      subject: 'Extension',
      body: 'Hello',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection (isAdmin) on user profile create',
    path: '/users/u-shadow',
    operation: 'create',
    auth: { uid: 'u-shadow', email_verified: true },
    payload: {
      uid: 'u-shadow',
      name: 'Attacker',
      roleLabel: 'Student Account',
      department: 'CS',
      signatureName: 'Attacker',
      defaultLength: 'Medium',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow field injection on draft update',
    path: '/drafts/draft-1',
    operation: 'update',
    auth: { uid: 'owner-uid', email_verified: true },
    payload: {
      subject: 'Updated',
      ghostFlag: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Owner reassignment attempt on draft update',
    path: '/drafts/draft-1',
    operation: 'update',
    auth: { uid: 'owner-uid', email_verified: true },
    payload: {
      owner_id: 'other-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt tampering on draft update',
    path: '/drafts/draft-1',
    operation: 'update',
    auth: { uid: 'owner-uid', email_verified: true },
    payload: {
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged timestamp (non-serverTimestamp) on create',
    path: '/drafts/draft-forged-time',
    operation: 'create',
    auth: { uid: 'owner-uid', email_verified: true },
    payload: {
      owner_id: 'owner-uid',
      recipient_role: 'Professor',
      purpose: 'Forged time test',
      tone: 'Formal',
      key_points: '',
      length: 'Large',
      subject: 'Test',
      body: 'Body',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Resource exhaustion: oversized body exceeding 15,000 chars',
    path: '/drafts/draft-huge',
    operation: 'create',
    auth: { uid: 'owner-uid', email_verified: true },
    payload: {
      owner_id: 'owner-uid',
      recipient_role: 'Professor',
      purpose: 'Oversized body test',
      tone: 'Polite',
      key_points: '',
      length: 'Large',
      subject: 'Huge body',
      body: 'A'.repeat(16000),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'ID poisoning / invalid length enum',
    path: '/drafts/invalid$id!!',
    operation: 'create',
    auth: { uid: 'owner-uid', email_verified: true },
    payload: {
      owner_id: 'owner-uid',
      recipient_role: 'Professor',
      purpose: 'Invalid enum test',
      tone: 'Polite',
      key_points: '',
      length: 'Gigantic',
      subject: 'Test',
      body: 'Body',
    },
    expected: 'PERMISSION_DENIED',
  },
];
