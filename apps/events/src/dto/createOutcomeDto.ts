import {
  IsArray,
  IsBoolean,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class Odd {
  @IsString()
  @ApiPropertyOptional({
    name: 'id',
    required: false,
    description: 'The id of the odd',
  })
  id: string;

  @IsString()
  @ApiPropertyOptional({ name: 'order', description: 'order of the odd' })
  order: string;

  @IsString()
  @ApiPropertyOptional({
    name: 'priceDecimal',
    description: 'decimal price of the odd',
  })
  priceDecimal: string;

  @IsString()
  @ApiPropertyOptional({
    name: 'priceAmerican',
    description: 'american price of the odd',
  })
  priceAmerican: string;

  @IsString()
  @ApiPropertyOptional({ name: 'bet', description: 'bet of the odd' })
  bet?: string;

  @IsString()
  @ApiPropertyOptional({ name: 'handicap', description: 'handicap of the odd' })
  handicap?: string;

  @IsString()
  @ApiPropertyOptional({ name: 'line', description: 'line of the odd' })
  line?: string;

  @IsString()
  @ApiProperty({ name: 'isActive', description: 'activate/deactivate outcome' })
  isActive: boolean;
}

export class Odds {
  @IsString()
  @ApiPropertyOptional({
    name: 'id',
    required: false,
    description: 'The id of the odds group',
  })
  id: string;

  @IsObject()
  @ApiPropertyOptional({ name: '1', description: 'first odd of group' })
  1: Odd;

  @IsObject()
  @ApiPropertyOptional({ name: '2', description: 'second odd of group' })
  2: Odd;

  @IsObject()
  @ApiPropertyOptional({
    name: 'X',
    description: 'third odd of group, usually represents draws',
  })
  X: Odd;
}

export class CreateOutcomeDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'name',
    description: 'name of the outcome',
  })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'type',
    description: 'type of the outcome',
  })
  type?: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'isActive',
    description: 'activate/deactivate outcome',
  })
  isActive?: boolean;

  @IsArray()
  @ApiPropertyOptional({
    name: 'odds',
    description: 'outcome odds',
  })
  odds: Odds[];
}
