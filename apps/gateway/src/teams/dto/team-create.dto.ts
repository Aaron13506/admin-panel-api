import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateTeamDto {
  @IsString()
  @ApiProperty({})
  name: string;

  @IsString()
  @ApiProperty({ description: 'Sport Id', example: 'hfec4e1uxb9gxi304k4axzun' })
  sports: string;

  @IsString()
  @ApiProperty({
    description: 'League Id',
    example: 'yjomlxlaskph59dvzpo6w06d',
  })
  league: string[];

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
}
