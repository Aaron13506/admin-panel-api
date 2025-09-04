import { IsString } from 'class-validator';

export class AbortMultipartDto {
  @IsString()
  key: string;

  @IsString()
  uploadId: string;
}
