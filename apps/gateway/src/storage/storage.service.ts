/**
 * Service StorageService
 *
 * Functions for save and retrieve files from storage
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  S3Client,
  UploadPartCommand,
  HeadObjectCommand,
  AbortMultipartUploadCommand,
  CreateMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import { Config } from 'libs/config.module';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PresignMultipartDto } from './dtos/presign-multipart.dto';
import { CompleteMultipartDto } from './dtos/complete-multipart.dto';
import { SqlService } from '@app/sql';
import { AbortMultipartDto } from './dtos/abort-multipart.dto';
import { Readable } from 'stream';
import { Response } from 'express';

const appConfig = new Config();

@Injectable()
export class StorageService {
  constructor(readonly prisma: SqlService) {}

  /**
   * Create R2 client
   */
  private createS3Client() {
    return new S3Client({
      region: 'auto',
      endpoint: appConfig.S3.endpoint,
      credentials: {
        accessKeyId: appConfig.S3.key,
        secretAccessKey: appConfig.S3.secret,
      },
      forcePathStyle: true,
    });
  }

  /**
   * Create multipart upload and return presigned URLs for parts
   */
  async createMultipartPresign(params: PresignMultipartDto) {
    const {
      type,
      filename,
      contentType = 'application/octet-stream',
      fileSize,
      partSize = 5 * 1024 * 1024,
    } = params;

    const s3 = this.createS3Client();
    const bucket = appConfig.S3.bucket;
    const key = `${type}/${uuidv4()}_${filename}`;

    // Create multipart upload
    const createCmd = new CreateMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const createResp = await s3.send(createCmd);

    if (!createResp.UploadId) {
      throw new Error('Failed to create multipart upload');
    }

    const uploadId = createResp.UploadId;

    const partCount = Math.ceil(fileSize / partSize);

    if (partCount > 10000) {
      // S3/R2 limit
      throw new Error(
        'File requires more than 10000 parts. Increase partSize.',
      );
    }

    const partUrls: { partNumber: number; url: string }[] = [];
    for (let i = 1; i <= partCount; i++) {
      const uploadPartCmd = new UploadPartCommand({
        Bucket: bucket,
        Key: key,
        PartNumber: i,
        UploadId: uploadId,
      });
      const url = await getSignedUrl(s3, uploadPartCmd, { expiresIn: 60 * 60 }); // 1h
      partUrls.push({ partNumber: i, url });
    }

    // Return upload info for client (admin) to upload parts directly
    return {
      uploadId,
      key,
      bucket,
      partSize,
      partCount,
      partUrls,
    };
  }

  /**
   * Complete multipart upload after client uploads parts and returns ETags
   */
  async completeMultipartUpload(params: CompleteMultipartDto) {
    const s3 = this.createS3Client();

    const bucket = appConfig.S3.bucket;

    const completeCmd = new CompleteMultipartUploadCommand({
      Bucket: bucket,
      Key: params.key,
      UploadId: params.uploadId,
      MultipartUpload: {
        Parts: params.parts.map((p) => ({
          PartNumber: p.PartNumber,
          ETag: p.ETag,
        })),
      },
    });

    const resp = await s3.send(completeCmd);

    // Get real metadata from r2
    const head = await s3.send(
      new HeadObjectCommand({ Bucket: bucket, Key: params.key }),
    );
    const contentType = head.ContentType || 'application/octet-stream';
    const size = head.ContentLength || null;

    const publicUrl = `${appConfig.S3.domain}/${params.key}`;

    // Save file record into DB
    const fileObject = await this.prisma.file.create({
      data: {
        filename: params.key || null,
        mimeType: `${contentType}`,
        size: size ? Number(size) : null,
        url: publicUrl,
      },
    });

    return {
      file: fileObject,
      response: resp,
    };
  }

  /**
   * Optional: abort multipart upload (cleanup)
   */
  async abortMultipartUpload(params: AbortMultipartDto) {
    const s3 = this.createS3Client();

    const bucket = appConfig.S3.bucket;

    const abortCmd = new AbortMultipartUploadCommand({
      Bucket: bucket,
      Key: params.key,
      UploadId: params.uploadId,
    });

    await s3.send(abortCmd);

    return { success: true };
  }

  /**
   * Get presigned URL for downloading an object
   */
  async getPresignedDownloadUrl(
    key: string,
    expiresIn = 3600,
  ): Promise<{ url: string }> {
    const s3 = this.createS3Client();

    const bucket = appConfig.S3.bucket;
    if (!bucket) {
      throw new InternalServerErrorException('S3_BUCKET not configured');
    }

    // timeout wrapper to avoid request hanging indefinitely
    const presignPromise = (async () => {
      const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
      return await getSignedUrl(s3, cmd, { expiresIn });
    })();

    // 8s timeout (ajusta si necesitas más)
    const timeoutMs = 8000;
    const timeout = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Presign timeout')), timeoutMs),
    );

    try {
      const url = await Promise.race([presignPromise, timeout]);
      return { url };
    } catch (err) {
      // Log the error para debugging (puedes usar tu logger)
      console.error('Presign GET failed:', (err as Error).message);

      // Fallback: si el bucket/objeto es público, construimos la URL pública
      // nota: ajusta la construcción si tu endpoint requiere /{bucket}/{key} o /{key}
      const publicUrl = appConfig.S3.endpoint.includes(bucket)
        ? `${appConfig.S3.endpoint}/${key}`
        : `${appConfig.S3.endpoint}/${key}`;

      return { url: publicUrl };
    }
  }

  /**
   * Stream object from S3/R2 to the express response (proxy)
   */
  async streamObjectToResponse(key: string, res: Response) {
    const s3 = this.createS3Client();
    const bucket = appConfig.S3.bucket;
    if (!bucket) {
      throw new InternalServerErrorException('S3_BUCKET not configured');
    }

    const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
    const resp = await s3.send(cmd);

    // set headers from object metadata if present
    if (resp.ContentType) {
      res.setHeader('Content-Type', resp.ContentType);
    }
    if (resp.ContentLength !== undefined) {
      res.setHeader('Content-Length', String(resp.ContentLength));
    }
    if (resp.ETag) {
      res.setHeader('ETag', resp.ETag);
    }

    const body = resp.Body as Readable | Uint8Array | undefined;
    if (!body) {
      res.status(404).send('Not found');
      return;
    }

    // Body can be a Readable stream (Node) - pipe it
    if (typeof (body as any).pipe === 'function') {
      (body as Readable).pipe(res);
      return;
    }

    // If body is a Uint8Array or Buffer-like, send it directly
    if (body instanceof Uint8Array) {
      res.send(Buffer.from(body));
      return;
    }

    // fallback
    res.status(500).send('Unable to stream object');
  }

  /**
   * Get files from database (for testing/demo purposes)
   */
  async listUploadedFiles() {
    return await this.prisma.file.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        uid: true,
        filename: true,
        mimeType: true,
        size: true,
        url: true,
        createdAt: true,
      },
      take: 50,
    });
  }
}
