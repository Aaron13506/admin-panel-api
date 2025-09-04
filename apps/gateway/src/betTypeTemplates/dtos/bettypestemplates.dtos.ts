import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsObject,
} from 'class-validator';

export class CreateBetTypeTemplateDto {
  @ApiProperty({
    description: 'The name of the bet type template',
    example: 'Template for Over/Under',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'The text for the first side of the bet type template',
    example: 'More than %s',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  text1?: string;

  @ApiProperty({
    description: 'The text for the X side of the bet type template',
    example: 'Equal to',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  textx?: string;

  @ApiProperty({
    description: 'The text for the second side of the bet type template',
    example: 'Less than %s',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  text2?: string;

  @ApiProperty({
    description: 'The type for the first side of the bet type template',
    example: 'Pluss',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  type1?: string;

  @ApiProperty({
    description: 'The type for the X side of the bet type template',
    example: 'Equal',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  typex?: string;

  @ApiProperty({
    description: 'The type for the second side of the bet type template',
    example: 'Minus',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  type2?: string;

  @ApiProperty({
    description: 'The text for the time of the bet type template',
    example: 'First time',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  time?: string;

  @ApiProperty({
    description: 'The status of the bet type template, if active or not',
    example: true,
    required: false,
    type: Boolean,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @ApiProperty({
    description:
      'Object containing the translations texts in all supported languages for bettypetemplate props',
    example: {
      es_ES: {
        text1: `Este es el texto1 en es_ES`,
        textx: `Este es el textox en es_ES`,
        text2: `Este es el texto2 en es_ES`,
      },
      en_EN: {
        text1: `This is teh text1 in en_EN`,
        textx: `This is teh textx in en_EN`,
        text2: `This is teh text2 in en_EN`,
      },
    },
    required: false,
    type: Object,
    default: {},
  })
  @IsObject()
  @IsOptional()
  translations?: object;
}

export class UpdateBetTypeTemplateDto {
  @ApiProperty({
    description: 'The uuid of the bet type template',
    example: '6092826d-c221-4ea4-a743-56ae50063139',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  uid?: string;

  @ApiProperty({
    description: 'The name of the bet type template',
    example: 'Template for Over/Under',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'The text for the first side of the bet type template',
    example: 'More than %s',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  text1?: string;

  @ApiProperty({
    description: 'The text for the X side of the bet type template',
    example: 'Equal to',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  textx?: string;

  @ApiProperty({
    description: 'The text for the second side of the bet type template',
    example: 'Less than %s',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  text2?: string;

  @ApiProperty({
    description: 'The type for the first side of the bet type template',
    example: 'Pluss',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  type1?: string;

  @ApiProperty({
    description: 'The type for the X side of the bet type template',
    example: 'Equal',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  typex?: string;

  @ApiProperty({
    description: 'The type for the second side of the bet type template',
    example: 'Minus',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  type2?: string;

  @ApiProperty({
    description: 'The text for the time of the bet type template',
    example: 'First time',
    required: false,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  time?: string;

  @ApiProperty({
    description: 'The status of the bet type template, if active or not',
    example: true,
    required: false,
    type: Boolean,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @ApiProperty({
    description:
      'Object containing the translations texts in all supported languages for bettypetemplate props',
    example: {
      es_ES: {
        text1: `Este es el texto1 en es_ES`,
        textx: `Este es el textox en es_ES`,
        text2: `Este es el texto2 en es_ES`,
      },
      en_EN: {
        text1: `This is teh text1 in en_EN`,
        textx: `This is teh textx in en_EN`,
        text2: `This is teh text2 in en_EN`,
      },
    },
    required: false,
    type: Object,
    default: {},
  })
  @IsObject()
  @IsOptional()
  translations?: object;
}

export class DestroyBetTypeTemplateDto {
  @ApiProperty({
    description: 'The uuid of the bet type template',
    example: '6092826d-c221-4ea4-a743-56ae50063139',
    required: true,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  uid: string;
}
