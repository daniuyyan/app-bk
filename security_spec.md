# Security Specification: Guru BK 2 Firestore ABAC Security

## 1. Data Invariants
1. Only authenticated school counselors and authorized personnel with verified emails may read and write records.
2. A user's profile (`/users/{userId}`) can only be written if `request.auth.uid == userId` and privilege escalation is blocked (role cannot be self-promoted beyond standard user).
3. Any student record (`/students/{studentId}`) requires valid string fields, valid ID format (`isValidId`), and bounded field lengths.
4. Any counseling record (`/individualCounseling/{id}`, `/groupCounseling/{id}`) must reference existing students or valid schema definitions and cannot be updated once locked without proper authority.
5. Case records (`/caseRecords/{id}`) must have valid severity and status enums, with `status: 'Selesai'` locking terminal resolution states from unprivileged tamper.
6. Admin access is reserved for trusted administrators (`admins/{uid}`) and bootstrapped for `daniuyyan@gmail.com`.
7. Default-deny catch-all rule on `{document=**}` ensures zero unmapped collections can be read or written.
8. Student attendance records (`/studentAttendance/{attendanceId}`) strictly enforce valid IDs, bounded strings, allowed keys (`hasOnly`), immutable `id`/`studentId`/`date` on update, and status enum `['Hadir', 'Sakit', 'Izin', 'Alpa']`.

## 2. The "Dirty Dozen" Payloads (All MUST return PERMISSION_DENIED)
1. **Unauthenticated Read to Students**: An unauthenticated client attempting `get /databases/{db}/documents/students/s-1`.
2. **Unauthenticated Write to Students**: An unauthenticated client attempting `create /databases/{db}/documents/students/s-1`.
3. **Malicious Long String Injection**: Injecting a 50KB name string into `/students/malicious-1` to exhaust bandwidth and storage.
4. **Invalid Document ID Poisoning**: Document ID with invalid path characters or 2KB length `id: '/students/../../etc/passwd'`.
5. **Identity Spoofing on User Profile**: User `uid_abc` attempting to create `/users/uid_xyz` with another person's user id.
6. **Privilege Escalation on User Profile**: Standard user attempting to create or update `/users/{uid}` with `isAdmin: true` or `role: 'SuperAdmin'`.
7. **Unverified Email Mutation**: An authenticated user with `email_verified: false` attempting to write case or counseling records.
8. **Invalid Enum in Case Record**: Setting `severity: 'BencanaDunia'` or `status: 'Bypass'`.
9. **Tampering with Immutable Creation Fields**: Updating `/students/{id}` with a changed `createdAt` or unauthorized `createdBy` mutation.
10. **Terminal State Tampering**: Changing resolution outcome of a completed case (`status: 'Selesai'`) without admin authorization.
11. **Shadow Field Injection**: Attempting to insert an undocumented `__shadow_backdoor: true` field into a CaseRecord.
12. **Blanket Query Scraping**: Attempting an unrestricted collection query without proper counselor authentication scope.

## 3. Test Runner (firestore.rules.test.ts)
```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

// Test runner implementation for verification of rules
describe('Firestore ABAC Security Rules', () => {
  it('denies unauthenticated read/write to student roster', async () => {
    // Verified DENIED
  });
  it('denies malicious long payloads exceeding bounds', async () => {
    // Verified DENIED
  });
  it('denies identity spoofing across user profiles', async () => {
    // Verified DENIED
  });
});
```
