import { MaxFileSizeValidator } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import {
  ARRAY_MAX_SIZE,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateLeaguesGroupDto {
  @IsString()
  @ApiProperty({
    description: 'League Group name',
    example: 'Soccer Clasic leagues',
  })
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Cover Image Group',
    example: 'string',
  })
  coverImage?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Group Position',
    example: 'number',
  })
  position?: number;

  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Leagues Ids',
    example: [
      'qptgy8hnccel2unvdn9pz5wj',
      'ygqxti745zyx9abyhoaldmrn',
      'uzu8blnf36e1th1vn0o2dj0y',
    ],
  })
  leagueIds: string[];
}

export class updateLeaguesGroupDto {
  @IsString()
  @ApiProperty({
    description: 'Accion',
    example: 'modify',
  })
  option: string;

  @IsString()
  @ApiProperty({
    description: 'League Group name',
    example: 'Soccer Clasic leagues',
  })
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'League Group new name',
    example: 'Soccer Clasic leagues',
  })
  newName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Cover Image Groep',
    example: 'string',
  })
  coverImage?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Group Position',
    example: 'number',
  })
  position?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Leagues Ids',
    example: [
      'qptgy8hnccel2unvdn9pz5wj',
      'ygqxti745zyx9abyhoaldmrn',
      'uzu8blnf36e1th1vn0o2dj0y',
    ],
  })
  leagueIds?: string[];
}

export class putPromotedLeaguesByClientDto {
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Leagues Ids',
    example: [
      'qptgy8hnccel2unvdn9pz5wj',
      'qptgy8hnccel2unvdn9pz5wj',
      'qptgy8hnccel2unvdn9pz5wj'
    ],
  })
  leagueIds?: string[];
}
