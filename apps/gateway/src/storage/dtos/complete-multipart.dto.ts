import {
  IsArray,
  IsInt,
  IsString,
  ValidateNested,
  ArrayMinSize,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PartETagDto {
  @Type(() => Number)
  @IsInt()
  PartNumber: number;

  @IsString()
  ETag: string;
}

export class CompleteMultipartDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  uploadId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PartETagDto)
  parts: PartETagDto[];
}
