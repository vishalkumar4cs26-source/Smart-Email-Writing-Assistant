# Security Specification — Smart Email Writing Assistant

## 1. Data Invariants

1. **Zero Public Data**: Unauthenticated requests must be denied on all paths (`/{document=**}` default-deny).
2. **Strict PII & Profile Isolation**: `users/{userId}` can only be read, created, updated, or deleted when `request.auth.uid == userId`. Listing the `users` collection is strictly forbidden (`allow list: if false;`).
3. **Strict Draft Ownership**: Every document in `drafts/{draftId}` must have `owner_id == request.auth.uid`. Users may only read, list, update, or delete drafts where `resource.data.owner_id == request.auth.uid`.
4. **Verified Identity for Writes**: All write operations require `request.auth.token.email_verified == true`.
5. **Immutable Identity & Timestamps**: `uid` / `owner_id` and `createdAt` can never be modified after creation. `createdAt` and `updatedAt` must strictly match `request.time`.
6. **Exact Schema & Volumetric Bounds**: No shadow/extra fields are allowed on create (`keys().hasOnly(...)`) or update (`affectedKeys().hasOnly(...)`). All strings enforce strict `maxLength` bounds matching `firebase-blueprint.json`, and all document IDs match `^[a-zA-Z0-9_\-]+$` with `size() <= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path & Operation | Malicious Payload / Condition | Expected Result |
| - | - | - | - | - |
| 1 | Unauthenticated Draft Read | `GET /drafts/draft-1` | `auth = null` | `PERMISSION_DENIED` |
| 2 | Cross-User Profile PII Read | `GET /users/victimUid` | `auth.uid = 'attackerUid'` | `PERMISSION_DENIED` |
| 3 | User Collection Scraping | `LIST /users` | `auth.uid = 'attackerUid'` | `PERMISSION_DENIED` |
| 4 | Cross-User Draft Hijack (Create) | `CREATE /drafts/d1` | `{ owner_id: 'victimUid', ... }` while `auth.uid = 'attackerUid'` | `PERMISSION_DENIED` |
| 5 | Unverified Email Write | `CREATE /drafts/d2` | `auth.token.email_verified = false` | `PERMISSION_DENIED` |
| 6 | Shadow Field Injection (Create) | `CREATE /users/u1` | Valid profile + `{ isAdmin: true }` | `PERMISSION_DENIED` |
| 7 | Shadow Field Injection (Update) | `UPDATE /drafts/d1` | Valid subject update + `{ approvedByAdmin: true }` | `PERMISSION_DENIED` |
| 8 | Owner Reassignment on Update | `UPDATE /drafts/d1` | `{ owner_id: 'otherUser', updatedAt: serverTimestamp() }` | `PERMISSION_DENIED` |
| 9 | CreatedAt Tampering on Update | `UPDATE /drafts/d1` | `{ createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` | `PERMISSION_DENIED` |
| 10 | Client-Forged Timestamp on Create | `CREATE /drafts/d3` | `{ createdAt: Timestamp(2020-01-01), updatedAt: Timestamp(2020-01-01) }` | `PERMISSION_DENIED` |
| 11 | Resource Exhaustion (Oversized Body) | `CREATE /drafts/d4` | `{ body: 'A'.repeat(25000), ... }` (> 15000 limit) | `PERMISSION_DENIED` |
| 12 | ID Poisoning / Invalid Enum | `CREATE /drafts/bad$id!!` | Invalid document ID or `{ length: 'Gigantic' }` | `PERMISSION_DENIED` |
