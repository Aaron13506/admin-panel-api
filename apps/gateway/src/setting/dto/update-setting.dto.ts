import { PartialType } from '@nestjs/mapped-types';
import { CreateSettingDto } from './create-setting.dto';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSettingDto extends PartialType(CreateSettingDto) {
  id: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'Setting Name',
    example: 'Default Setting',
  })
  templateName?: string;

  @ApiProperty({
    description: 'Themes',
    example: ['dark-blue', 'green-olive', 'grey-white'],
  })
  @IsArray()
  themes: string[];
}
