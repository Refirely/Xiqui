# Payload-First Security TDD Specification (`security_spec.md`)

## 1. Data Invariants
1. **Identity & Ownership Invariant**: A `/passportJournals/{userId}` document can only be created, read (`get`), or updated by an authenticated user with a verified email (`request.auth.token.email_verified == true`) whose `request.auth.uid == userId` and `ownerId == request.auth.uid`.
2. **Schema & Volumetric Invariant**: Every string field is strictly bounded (`q*Country <= 60`, `birthday26Country <= 100`, `q*Note <= 1000`, `birthday26Note <= 1000`, `ownerId` 1..128 alphanumeric/hyphen/underscore). `dreamDestinations` is a bounded list of at most 3 items.
3. **Temporal & Immutability Invariant**: `createdAt` and `updatedAt` must equal `request.time` on creation. On update, `ownerId` and `createdAt` are immutable, and `updatedAt` must equal `request.time`.
4. **No Shadow Fields**: `hasAll` and `hasOnly` enforce the exact 24 keys of `PassportJournal`.

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated Write**: `auth = null`, attempting to create `/passportJournals/user_1`.
2. **Unverified Email Spoof**: `auth = { uid: 'user_1', token: { email_verified: false } }`, attempting to create `/passportJournals/user_1`.
3. **Cross-User Path Spoof**: `auth.uid = 'attacker_1'`, attempting to write to `/passportJournals/victim_1`.
4. **OwnerId Mismatch Payload**: `auth.uid = 'user_1'`, path `/passportJournals/user_1`, payload has `ownerId: 'victim_1'`.
5. **Shadow Field Injection**: Payload includes `isAdmin: true` alongside required fields.
6. **Oversized String ("Denial of Wallet")**: `q1Note` contains a 5,000-character string (exceeds `maxLength: 1000`).
7. **Unbounded Array Attack**: `dreamDestinations` contains 10 countries (exceeds `.size() <= 3`).
8. **Array Element Type Poisoning**: `dreamDestinations` contains `[12345]` instead of a string.
9. **Client Timestamp Forgery on Create**: `createdAt` is set to a past timestamp instead of `request.time`.
10. **Immutable Field Mutation on Update**: Attempting to mutate `createdAt` or `ownerId` during `update`.
11. **Malformed Document ID Poisoning**: Document ID contains illegal characters or exceeds 128 chars.
12. **Unauthorized Cross-User Read**: `auth.uid = 'attacker_1'` attempting `get` on `/passportJournals/user_1`.
