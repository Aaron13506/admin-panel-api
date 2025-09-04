import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class CreateSettingDto {
  @IsString()
  @ApiProperty({
    description: 'Template Name',
    example: 'Default Template',
  })
  @IsOptional()
  templateName: string;

  @ApiProperty({
    description: 'Themes',
    example: ['dark-blue', 'green-olive', 'grey-white'],
  })
  @IsArray()
  themes: string[];
}
