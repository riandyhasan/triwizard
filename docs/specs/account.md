# Spec — Account (settings, GDPR)

Requirements: FR-ACC-1…3, FR-AUTH-7/8, NFR-12.
Code: `src/server/functions/account.ts` (export body in
`src/server/services/account.ts#exportUserData`, tested in
`tests/integration/account.test.ts`), `src/routes/_authed/settings.tsx`.

- **Data Export** `exportUserData()` returns JSON `{exportedAt, user,
applications (incl. trashed), stageTransitions, documents (metadata only),
customStages, roadmaps, topics, materials, topicLinks}`. Files are downloaded
  individually.
- **Account Deletion** `deleteAccount({confirm:'DELETE'})` (else
  `CONFIRM_REQUIRED`):
  1. delete each distinct Stored File (errors ignored);
  2. delete the `user` row → FK cascade removes sessions, accounts,
     applications, stage_transitions, documents, custom_stages, roadmaps,
     topics, materials, topic_links.
- Settings shows change password and change email only when the active
  strategy's `capabilities` allow them. OAuth buttons appear only when configured.
- Theme: light/dark/system via `next-themes`.
