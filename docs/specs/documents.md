# Spec — Documents & storage

Requirements: FR-DOC-1…7.
Code: `src/server/functions/documents.ts`, `src/routes/api/documents/$documentId.ts`,
`src/lib/storage/*`, `src/components/documents/*`, `src/routes/_authed/documents.tsx`.

## Rules

| Rule             | Value                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| Max file         | 10 MB → `FILE_TOO_LARGE`                                                                           |
| Types            | `application/pdf`, DOCX MIME. **And** magic bytes `%PDF` or `PK\x03\x04` → else `UNSUPPORTED_TYPE` |
| Quota            | 500 MB = sum of `file_size` of the User's Documents → `QUOTA_EXCEEDED`                             |
| Application link | must be owned by the User → `NOT_FOUND`                                                            |
| Storage key      | `${userId}/${uuid}-${sanitized name ≤120}`; local provider rejects `..`/absolute keys              |

Upload is a `FormData` server fn. `fileType` defaults to `other`.

## Operations

- `getDocuments({scope: all|global|application, applicationId})` → documents +
  `storageUsed` + `quota`.
- `attachDocument({documentId, applicationId})` → new `documents` row with the
  same `storage_path` (no copy). It counts toward Quota again at full size.
- `deleteDocument({id})` → delete the Stored File only when this is the last
  row that references the path. Storage errors are swallowed.
- `GET /api/documents/:id` → 401 without a session, 404 if not owned. S3
  provider: 302 to a 1-hour presigned URL. Local: streams bytes with
  `Content-Disposition: inline`.

## Storage providers

`STORAGE_DRIVER=local` (default; `LOCAL_STORAGE_PATH`, default `./uploads`) or
`s3` (`S3_*`, path-style for MinIO). Interface: `putObject`, `getObjectBytes`,
`getSignedUrl` (null if unsupported), `deleteObject`, `supportsSignedUrl`.

## Known gaps

- Trashing an Application leaves its Documents (and their Quota usage) in place.
- Attached copies double-count Quota.
- `deleteDocument`'s input is not zod-validated (`(data) => data`).
