// Pluggable document storage. Server-only (imported by server functions /
// the download route). STORAGE_DRIVER=local (filesystem, dev) | s3 (MinIO/S3).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export const STORAGE_DRIVER =
  process.env.STORAGE_DRIVER === 's3' ? 's3' : 'local'

const LOCAL_ROOT = resolve(process.cwd(), 'uploads')

let s3: S3Client | null = null
function s3Client() {
  if (!s3) {
    s3 = new S3Client({
      region: process.env.S3_REGION ?? 'us-east-1',
      endpoint: process.env.S3_ENDPOINT,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY ?? '',
        secretAccessKey: process.env.S3_SECRET_KEY ?? '',
      },
    })
  }
  return s3
}
const BUCKET = process.env.S3_BUCKET ?? 'documents'

export async function putObject(
  key: string,
  bytes: Uint8Array,
  contentType: string,
) {
  if (STORAGE_DRIVER === 's3') {
    await s3Client().send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: bytes,
        ContentType: contentType,
      }),
    )
    return
  }
  const path = join(LOCAL_ROOT, key)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, bytes)
}

export async function getObjectBytes(key: string): Promise<Uint8Array> {
  if (STORAGE_DRIVER === 's3') {
    const res = await s3Client().send(
      new GetObjectCommand({ Bucket: BUCKET, Key: key }),
    )
    return new Uint8Array(await res.Body!.transformToByteArray())
  }
  return new Uint8Array(await readFile(join(LOCAL_ROOT, key)))
}

// For s3 the download route 302-redirects here; for local it streams bytes.
export async function presignedGetUrl(
  key: string,
  expiresSec = 3600,
): Promise<string | null> {
  if (STORAGE_DRIVER !== 's3') return null
  return getSignedUrl(
    s3Client(),
    new GetObjectCommand({ Bucket: BUCKET, Key: key }),
    { expiresIn: expiresSec },
  )
}

export async function deleteObject(key: string) {
  if (STORAGE_DRIVER === 's3') {
    await s3Client().send(
      new DeleteObjectCommand({ Bucket: BUCKET, Key: key }),
    )
    return
  }
  await rm(join(LOCAL_ROOT, key), { force: true })
}
