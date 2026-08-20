import { extname } from 'path';
import { randomUUID } from 'crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

/** The subset of an uploaded multipart file the storage layer needs. */
export interface UploadedFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

/** Result of a successful upload: the stored object key and a usable URL. */
export interface UploadResult {
  /** S3 object key, e.g. `restaurants/8f1c2a3b.png`. Persist this. */
  key: string;
  /**
   * For public uploads: the permanent public URL.
   * For private uploads: a short-lived presigned GET URL (for immediate preview).
   */
  url: string;
}

/**
 * Thin wrapper around the AWS S3 v3 client. Public assets (logos, banners,
 * offer images, avatars) are stored readable and served from a permanent URL.
 * Private assets (legal documents) are stored without public read and served
 * through short-lived presigned URLs generated on demand.
 */
@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly region: string;
  private readonly publicRead: boolean;
  private readonly publicBaseUrl: string;
  private readonly signedUrlTtl: number;

  constructor(private readonly config: ConfigService) {
    this.region = this.config.getOrThrow<string>('AWS_REGION');
    this.bucket = this.config.getOrThrow<string>('AWS_S3_BUCKET');
    this.publicRead = this.config.get<boolean>('AWS_S3_PUBLIC_READ') ?? true;
    this.signedUrlTtl = this.config.get<number>('AWS_S3_SIGNED_URL_TTL') ?? 900;
    this.publicBaseUrl = (
      this.config.get<string>('AWS_S3_PUBLIC_BASE_URL') ||
      `https://${this.bucket}.s3.${this.region}.amazonaws.com`
    ).replace(/\/+$/, '');

    this.client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.config.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.config.getOrThrow<string>(
          'AWS_SECRET_ACCESS_KEY',
        ),
      },
    });
  }

  /**
   * Upload a publicly readable asset and return its permanent URL. Keys live
   * under a `public/` prefix so a bucket policy can grant public read to
   * `public/*` only, keeping the private `documents/` prefix unreadable.
   */
  async uploadPublic(
    file: UploadedFile,
    folder: string,
  ): Promise<UploadResult> {
    const key = this.buildKey(`public/${folder}`, file.originalname);

    await this.put(
      key,
      file,
      this.publicRead ? ObjectCannedACL.public_read : undefined,
    );

    return { key, url: this.publicUrl(key) };
  }

  /** Upload a private asset; the returned URL is a short-lived presigned link. */
  async uploadPrivate(
    file: UploadedFile,
    folder: string,
  ): Promise<UploadResult> {
    const key = this.buildKey(folder, file.originalname);
    await this.put(key, file);

    return { key, url: await this.getSignedUrl(key) };
  }

  /** Generate a fresh presigned GET URL for a stored (private) object key. */
  getSignedUrl(key: string, expiresIn = this.signedUrlTtl): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn });
  }

  /**
   * Resolve a stored value to something the client can open. Legacy/public
   * values that are already full URLs are returned untouched; bare object keys
   * are turned into a fresh presigned URL. Empty input passes through.
   */
  async resolveUrl(value?: string): Promise<string | undefined> {
    if (!value) return value;

    return this.isKey(value) ? this.getSignedUrl(value) : value;
  }

  /** The permanent public URL for a key (only valid for public-read objects). */
  publicUrl(key: string): string {
    return `${this.publicBaseUrl}/${key}`;
  }

  /** True when a stored value is a bare object key rather than a full URL. */
  isKey(value: string): boolean {
    return !!value && !/^https?:\/\//i.test(value);
  }

  /** Best-effort delete; never throws (cleanup must not break the caller). */
  async delete(key: string): Promise<void> {
    if (!key || !this.isKey(key)) return;

    try {
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
      );
    } catch (err) {
      this.logger.warn(
        `Failed to delete S3 object "${key}": ${(err as Error).message}`,
      );
    }
  }

  private put(
    key: string,
    file: UploadedFile,
    acl?: ObjectCannedACL,
  ): Promise<unknown> {
    return this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentLength: file.size,
        ...(acl ? { ACL: acl } : {}),
      }),
    );
  }

  private buildKey(folder: string, originalname: string): string {
    const ext = extname(originalname || '').toLowerCase();
    const safeFolder = folder.replace(/^\/+|\/+$/g, '') || 'misc';
    return `${safeFolder}/${randomUUID()}${ext}`;
  }
}
