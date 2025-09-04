import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateEventDto {
  @IsString()
  @ApiProperty({
    name: 'name',
    description: 'new name for the event',
  })
  name: string;

  @IsString()
  @ApiProperty({
    name: 'status',
    description: 'new status for the event',
    example: 'nsy',
  })
  status?: string;

  @IsString()
  @ApiProperty({
    name: 'startDate',
    description: 'new start date for the event',
  })
  startDate?: Date;

  @IsString()
  @ApiProperty({
    name: 'sport',
    description: 'new sport for the event',
  })
  sport: string;

  @IsString()
  @ApiProperty({
    name: 'league',
    description: 'new league for the event',
  })
  league: string;

  @IsString()
  @ApiProperty({
    name: 'home',
    description: 'new home team for the event',
  })
  home: string;

  @IsString()
  @ApiProperty({
    name: 'away',
    description: 'new away team for the event',
  })
  away: string;

  @IsString()
  @ApiProperty({
    name: 'country',
    description: 'new country for the event',
  })
  country?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    name: 'promoted',
    description: 'make event promoted or not',
  })
  promoted?: boolean;
}
