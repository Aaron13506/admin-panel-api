import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateLeagueDto {
  @IsOptional()
  @IsString()
  @ApiProperty({})
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Sport Id', example: 'hfec4e1uxb9gxi304k4axzun' })
  sport: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Country Id',
    example: 'h0x8a21kbrws6dgakr1kiz32',
  })
  country: string;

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

