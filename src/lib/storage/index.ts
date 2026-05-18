// Pluggable document storage (strategy pattern). Server-only.
// STORAGE_DRIVER=local (filesystem, VM default) | s3 (MinIO/S3).
import { LocalProvider } from './local'
import { S3Provider } from './s3'
import type { StorageProvider } from './types'

// Single shared instance (mirrors the old module-level singleton).
export const storage: StorageProvider =
  process.env.STORAGE_DRIVER === 's3' ? new S3Provider() : new LocalProvider()

export type { StorageProvider } from './types'

// Back-compat function API (unchanged signatures) so server/functions/
// documents.ts and account.ts keep importing these names with no change.
// The download route uses `storage` directly (capability flag).
export function putObject(
  key: string,
  bytes: Uint8Array,
  contentType: string,
) {
  return storage.putObject(key, bytes, contentType)
}

export function getObjectBytes(key: string): Promise<Uint8Array> {
  return storage.getObjectBytes(key)
}

export function presignedGetUrl(
  key: string,
  expiresSec = 3600,
): Promise<string | null> {
  return storage.getSignedUrl(key, expiresSec)
}

export function deleteObject(key: string) {
  return storage.deleteObject(key)
}
