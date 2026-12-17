# TROJAX Firestore Security Specification (Phase 0 TDD)

## Data Invariants
1. **Default Deny**: All unspecified collections and documents reject reads and writes.
2. **Public vs Draft Isolation**: Public readers (`request.auth == null`) may only read `settings/site` and documents with `status == 'published'` in `services`, `technologies`, `projects`, `pricing_plans`, `team_members`, `testimonials`, and `faqs`, plus `visible == true` in `project_categories` and `enabled == true` in `calculator_modules`. Drafts are readable only by verified admins/editors.
3. **PII Isolation**: `inquiries`, `newsletter_subscribers`, `admins`, and `users/{uid}/private` contain PII and reject unauthenticated or non-admin reads.
4. **Immutable Audit Trail**: `audit_logs` permits create by verified admins/editors with `actorUid == request.auth.uid` and `createdAt == request.time`, and forbids all updates and deletes.
5. **Email Verification Gate**: Bootstrap owner (`mrvenomn99@gmail.com`) and all role-based writes require `request.auth.token.email_verified == true`.
6. **Strict Field Whitelisting & Bounded Arrays**: Every document validates exact allowed keys (`hasAll` + `hasOnly`), string lengths, safe URL prefixes, numeric bounds, and `request.time` timestamps.

## The Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `inquiries/{id}` -> `PERMISSION_DENIED`.
2. Unauthenticated read of `newsletter_subscribers/{id}` -> `PERMISSION_DENIED`.
3. Unauthenticated `list` of `pricing_plans` containing `status: 'draft'` -> `PERMISSION_DENIED`.
4. Unverified email spoof claiming bootstrap admin email -> `PERMISSION_DENIED`.
5. Privilege escalation writing `admins/{uid}` with `role: 'admin'` by non-admin -> `PERMISSION_DENIED`.
6. Shadow field (`isAdmin: true`) injected into `inquiries` creation -> `PERMISSION_DENIED`.
7. Creating `inquiries/{id}` with pre-marked `status: 'reviewed'` -> `PERMISSION_DENIED`.
8. Updating or deleting an `audit_logs/{id}` record -> `PERMISSION_DENIED`.
9. Injecting `javascript:alert(1)` in `services/{id}.imageUrl` or `projects/{id}.liveDemoUrl` -> `PERMISSION_DENIED`.
10. Document ID poisoning (`>128` chars or path traversal symbols) -> `PERMISSION_DENIED`.
11. Mutating `authorId` or `createdAt` during a `projects` update -> `PERMISSION_DENIED`.
12. Creating `media_assets` exceeding 2MB (`sizeBytes > 2097152`) or wrong MIME type -> `PERMISSION_DENIED`.
