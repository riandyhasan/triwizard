// Storage strategy contract. Server-only. Each provider implements one
// backend (filesystem | S3/MinIO); the active one is selected in index.ts.
import { normalize } from 'node:path'

export interface StorageProvider {
  // True when getSignedUrl can return a usable URL (S3). When false the
  // download route streams bytes itself instead of 302-redirecting.
  readonly supportsSignedUrl: boolean
  putObject: (
    key: string,
    bytes: Uint8Array,
    contentType: string,
  ) => Promise<void>
  getObjectBytes: (key: string) => Promise<Uint8Array>
  // Returns null when the backend cannot sign (local filesystem).
  getSignedUrl: (key: string, expiresSec?: number) => Promise<string | null>
  deleteObject: (key: string) => Promise<void>
}

// Keys are server-generated (`${userId}/${uuid}-${safeName}`) so traversal
// shouldn't occur, but the local provider must still refuse any key that
// normalizes to an escape (`..`) or an absolute path.
export function assertSafeKey(key: string): void {
  if (!key || key.startsWith('/') || key.includes('\0')) {
    throw new Error('INVALID_STORAGE_KEY')
  }
  const norm = normalize(key)
  if (norm.startsWith('..') || norm.startsWith('/')) {
    throw new Error('INVALID_STORAGE_KEY')
  }
}
