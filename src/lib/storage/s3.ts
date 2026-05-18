// S3 / MinIO storage provider. Behavior preserved verbatim from the previous
// lib/storage.ts s3 branch, including lazy client construction.
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl as presign } from '@aws-sdk/s3-request-presigner'
import type { StorageProvider } from './types'

export class S3Provider implements StorageProvider {
  readonly supportsSignedUrl = true
  private client: S3Client | null = null
  private readonly bucket = process.env.S3_BUCKET ?? 'documents'

  private s3(): S3Client {
    if (!this.client) {
      this.client = new S3Client({
        region: process.env.S3_REGION ?? 'us-east-1',
        endpoint: process.env.S3_ENDPOINT,
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY ?? '',
          secretAccessKey: process.env.S3_SECRET_KEY ?? '',
        },
      })
    }
    return this.client
  }

  async putObject(key: string, bytes: Uint8Array, contentType: string) {
    await this.s3().send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType,
      }),
    )
  }

  async getObjectBytes(key: string): Promise<Uint8Array> {
    const res = await this.s3().send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    )
    return new Uint8Array(await res.Body!.transformToByteArray())
  }

  async getSignedUrl(
    key: string,
    expiresSec = 3600,
  ): Promise<string | null> {
    return presign(
      this.s3(),
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn: expiresSec },
    )
  }

  async deleteObject(key: string) {
    await this.s3().send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    )
  }
}
