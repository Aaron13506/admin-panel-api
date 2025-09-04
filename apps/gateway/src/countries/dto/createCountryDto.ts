import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateCountryDto {
  @IsString()
  @ApiProperty({})
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({})
  shortCode?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({})
  flag?: string;

  @IsOptional()
  @IsObject()
  @ApiProperty({
    description: 'Translate',
    example: { language_code: '2598' },
  })
  translate?: object;
}
