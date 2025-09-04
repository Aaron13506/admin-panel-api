/**
 * Controller StorageController
 *
 * Manage the logic for save and retireve files from storage
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import {
  PresignMultipartDto,
  PresignMultipartResponseDto,
} from './dtos/presign-multipart.dto';
import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StorageService } from './storage.service';
import { CompleteMultipartDto } from './dtos/complete-multipart.dto';
import { AbortMultipartDto } from './dtos/abort-multipart.dto';
import { Response } from 'express';

@ApiTags('File Storage')
@Controller('v1/store')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  /**
   * Initiate the process for upload files to R2 creating the presigned urls for it
   */
  @Post('/presign/initiate')
  @ApiOperation({
    summary:
      'Initiate the process for upload files to R2 creating the presigned urls for it',
  })
  @ApiBody({
    type: PresignMultipartDto,
    examples: {
      simple: {
        summary: 'Presign multipart example',
        value: {
          type: 'banner|logo|client',
          filename: 'big-banner.jpg',
          contentType: 'image/jpeg',
          fileSize: 150000000, // bytes
          partSize: 5242880, // 5MB
        },
      },
    },
  })
  async presignMultipart(
    @Body() body: PresignMultipartDto,
  ): Promise<PresignMultipartResponseDto> {
    // validate inputs, auth, etc.
    return this.storageService.createMultipartPresign({
      type: body.type,
      filename: body.filename,
      contentType: body.contentType,
      fileSize: body.fileSize,
      partSize: body.partSize,
    });
  }

  /**
   * Finalize file upload process with uploadId and key created on presign/initiate
   */
  @Post('/presign/complete')
  @ApiOperation({
    summary:
      'Finalize file upload process with uploadId and key created on presign/initiate',
  })
  @ApiBody({
    type: CompleteMultipartDto,
    examples: {
      complete: {
        summary: 'Complete multipart example',
        value: {
          key: '<type>/<uuid>_big-banner.jpg',
          uploadId: 'example-upload-id',
          parts: [
            { PartNumber: 1, ETag: '"etag-part-1"' },
            { PartNumber: 2, ETag: '"etag-part-2"' },
            // ...
          ],
        },
      },
    },
  })
  async completeMultipart(@Body() body: CompleteMultipartDto) {
    return await this.storageService.completeMultipartUpload({
      key: body.key,
      uploadId: body.uploadId,
      parts: body.parts,
    });
  }

  /**
   * Abort or cancel the file upload process on presign/initiate
   */
  @Post('/presign/abort')
  @ApiOperation({
    summary: 'Abort or cancel the file upload process on presign/initiate',
  })
  @ApiBody({
    type: AbortMultipartDto,
    examples: {
      abort: {
        summary: 'Abort multipart example',
        value: {
          key: '<type>/<uuid>_big-banner.jpg',
          uploadId: 'example-upload-id',
        },
      },
    },
  })
  async abortMultipart(@Body() body: AbortMultipartDto) {
    return this.storageService.abortMultipartUpload({
      key: body.key,
      uploadId: body.uploadId,
    });
  }

  /**
   * Download or stream a file by its key (public or private)
   */
  @Get('/download')
  @ApiOperation({
    summary: 'Stream a file stored in r2 by its key',
  })
  async download(@Query('key') key: string, @Res() res?: Response) {
    const mode = `proxy`;
    const expiresIn = 180;

    if (!key) {
      return { error: 'Missing key query param' };
    }

    if (mode === 'proxy') {
      // stream the object through the API (useful if file is private)
      if (!res) {
        return { error: 'Response object required for proxy mode' };
      }
      await this.storageService.streamObjectToResponse(key, res);
      return; // response already handled
    }

    // default: return presigned GET url
    const { url } = await this.storageService.getPresignedDownloadUrl(
      key,
      expiresIn,
    );
    return { url };
  }

  /**
   * List files objects related with s3/r2 uploaded files (for testing/demo purposes)
   */
  @Get('/uploaded')
  @ApiOperation({
    summary:
      'List files objects related with s3/r2 uploaded files (for testing/demo purposes)',
  })
  async uploadedFiles() {
    return this.storageService.listUploadedFiles();
  }
}
