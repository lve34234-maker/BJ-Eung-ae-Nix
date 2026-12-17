# Firestore Security Specification

## 1. Data Invariants
- **Default Deny**: All paths not explicitly matched (`/{document=**}`) deny all reads and writes.
- **Public Non-PII Directory**: `/employees/{employeeId}` stores only `name`, `rank`, `createdAt`, and `updatedAt` (no PII such as email, phone, or address) and allows public read/list constrained by valid ID and field presence.
- **Admin-Only Mutations**: Only verified admins (`request.auth != null && request.auth.token.email_verified == true` and matching bootstrapped admin email or `/admins/{uid}`) may create, update, or delete `/employees/{employeeId}`.
- **Strict Schema & Size Guards**: `name` must be 1..40 chars, `rank` must be 1..30 chars, document keys must strictly match `['name', 'rank', 'createdAt', 'updatedAt']`.
- **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
- **Path Variable Hardening**: All single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Unauthenticated user attempts `create` on `/employees/emp_1`.
2. **Unverified Email Admin Spoof**: Signed-in user with `email: 'lve34234@gmail.com'` and `email_verified: false` attempts `create` on `/employees/emp_2`.
3. **Non-Admin Verified User Write**: Signed-in verified user `other@example.com` (not in `/admins`) attempts `create` on `/employees/emp_3`.
4. **Shadow Field Injection on Create**: Admin attempts `create` with extra field `isAdmin: true` or `salary: 999999`.
5. **Client-Spoofed Timestamp on Create**: Admin attempts `create` with `createdAt: new Date(0)` instead of `serverTimestamp()`.
6. **Oversized Name Poisoning**: Admin attempts `create` with `name` of 41+ characters (e.g. `'A'.repeat(100)`).
7. **Oversized Rank Poisoning**: Admin attempts `create` with `rank` of 31+ characters.
8. **Type Poisoning on Update**: Admin attempts `update` setting `rank: 12345` (number instead of string).
9. **Immutable `createdAt` Mutation**: Admin attempts `update` changing `createdAt` to a new timestamp.
10. **Shadow Field Injection on Update**: Admin attempts `update` adding an undeclared key `department: 'IT'`.
11. **Malformed Document ID Poisoning**: Admin attempts `create` at `/employees/bad$id!@#` or 200-char ID.
12. **Unauthorized Admin Self-Promotion**: Signed-in user attempts `create` on `/admins/{uid}` to grant themselves admin role.

## 3. Test Runner
See `/firestore.rules.test.ts` for the verification cases corresponding to all 12 Dirty Dozen payloads.
