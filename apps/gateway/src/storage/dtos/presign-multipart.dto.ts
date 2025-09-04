import { IsInt, IsOptional, IsString, Min, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class PresignMultipartDto {
  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  filename: string;

  @IsOptional()
  @IsString()
  contentType?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  fileSize: number;

  // Min 5MB for S3 multipart (except last part)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5 * 1024 * 1024)
  partSize?: number;
}

export class PresignPartUrlDto {
  partNumber: number;
  url: string;
}

export class PresignMultipartResponseDto {
  uploadId: string;
  key: string;
  bucket: string;
  partSize: number;
  partCount: number;
  partUrls: PresignPartUrlDto[];
  publicUrl?: string;
}
