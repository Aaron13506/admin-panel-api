import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateProviderDto {
  @ApiProperty({
    description: 'Provider Name',
    example: '360Sport',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Provider Cursor',
    example: 'Cursor',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  cursor: string;

  @ApiProperty({
    description: 'Provider Url',
    example: 'www.provider.com',
    type: String,
  })
  @IsOptional()
  @IsString()
  url: string;

  @ApiProperty({
    description: 'Provider Token',
    example: 'Aasdwasd-sdasdw',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Provider Config',
    example: {
      theme: 'Theme',
      settings: 'Default Settings',
    },
    type: Object,
    required: false,
  })
  @IsOptional()
  @IsObject()
  config: object;

  @ApiProperty({
    description: 'Provider Status',
    example: true,
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({
    description:
      'Upcoming Interval Customized interval in milliseconds the example is equal to five minutes',
    example: '300000 ',
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  upcomingInterval: string;

  @ApiProperty({
    description:
      'In Play Interval Customized interval in milliseconds the example is equal to five minutes',
    example: '300000',
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  inPlayInterval: number;

  @ApiProperty({
    description:
      'Team interval Customized interval in milliseconds the example is equal to one hour',
    example: '3600000',
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  teamInterval: number;

  @ApiProperty({
    description:
      'league Interval Customized interval in milliseconds the example is equal to one hour',
    example: '3600000 ',
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  leagueInterval: number;
}
