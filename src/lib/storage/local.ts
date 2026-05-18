// Filesystem storage provider (VM default). Files live under
// LOCAL_STORAGE_PATH (absolute, volume-backed on the VM) or ./uploads in dev
// — byte-identical to the previous LOCAL_ROOT so existing rows stay readable.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { assertSafeKey } from './types'
import type { StorageProvider } from './types'

export class LocalProvider implements StorageProvider {
  readonly supportsSignedUrl = false
  private readonly root: string

  constructor(root?: string) {
    const configured = root ?? process.env.LOCAL_STORAGE_PATH
    this.root = configured
      ? resolve(configured)
      : resolve(process.cwd(), 'uploads')
  }

  async putObject(key: string, bytes: Uint8Array, _contentType: string) {
    assertSafeKey(key)
    const path = join(this.root, key)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, bytes)
  }

  async getObjectBytes(key: string): Promise<Uint8Array> {
    assertSafeKey(key)
    return new Uint8Array(await readFile(join(this.root, key)))
  }

  async getSignedUrl(): Promise<string | null> {
    return null
  }

  async deleteObject(key: string) {
    assertSafeKey(key)
    await rm(join(this.root, key), { force: true })
  }
}
