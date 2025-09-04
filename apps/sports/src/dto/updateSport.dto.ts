import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateSportByIdDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    name: 'name',
    description: 'name Sport',
  })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    name: 'cursor',
    description: 'Sport cursor',
  })
  cursor?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    name: 'flag',
    description: 'Sport flag',
  })
  flag?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    name: 'isOnline',
    description: 'Sport Status',
  })
  isOnline?: boolean;

  @IsOptional()
  @IsObject()
  @ApiProperty({
    description: 'Translate',
    example: { language_code: '2598' },
  })
  translate?: object;

  @IsOptional()
  @ApiProperty({
    description: 'isDeleted',
    example: true,
  })
  isDeleted?: boolean;
}
