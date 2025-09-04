/**
 * Dto for update a client profile
 */

import { ApiProperty } from '@nestjs/swagger';
import { AchievementsFormat, clientTypeEnum } from '@prisma/client';
import {
  IsString,
  IsNotEmpty,
  IsUrl,
  IsEnum,
  IsUUID,
  IsOptional,
  IsArray,
  IsNumber,
} from 'class-validator';

export class typeBettype {
  uid: string;
  order: number;
  active: boolean;
  promoted: boolean;
}

export class CreateClientProfileDto {
  @ApiProperty({ description: 'Unique client identifier' })
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  client_uid: string;

  @ApiProperty({
    description: 'Link provided by the client to validate their users',
  })
  @IsNotEmpty()
  @IsString()
  @IsUrl()
  validate_link: string;

  @ApiProperty({
    description:
      'Link provided by the client to access the wallet information of its users',
  })
  @IsNotEmpty()
  @IsString()
  @IsUrl()
  @IsOptional()
  balance_link?: string;

  @ApiProperty({
    description:
      'Link provided by the client to credit the wallet balance of its users',
  })
  @IsNotEmpty()
  @IsString()
  @IsUrl()
  @IsOptional()
  credit_link?: string;

  @ApiProperty({
    description:
      'Link provided by the client to debit the wallet balance of its users',
  })
  @IsNotEmpty()
  @IsString()
  @IsUrl()
  @IsOptional()
  debit_link?: string;

  @ApiProperty({ description: 'Achievement Format' })
  @IsNotEmpty()
  @IsEnum(AchievementsFormat)
  @IsOptional()
  achievement_format?: AchievementsFormat;

  @ApiProperty({ description: 'Array of uuids of coins to relate with client' })
  @IsOptional()
  @IsArray()
  currencies?: Array<string>;

  @ApiProperty({ description: 'Uid of the main currency for the client' })
  @IsOptional()
  @IsString()
  main_currency?: string;

  @ApiProperty({ description: 'The timezone of client' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiProperty({ description: 'The type of client, if Online or Box-office' })
  @IsOptional()
  @IsEnum(clientTypeEnum)
  type?: clientTypeEnum;

  @ApiProperty({
    description: 'Name of the template that the client prefers to view the app',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  template?: string;

  @ApiProperty({
    description:
      'Name of the theme of the selected template that the client prefers to view the app',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  theme?: string;

  @ApiProperty({
    description: 'Client uuid from which it inherits its configuration',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  inherits_from_client?: string;

  @ApiProperty({
    description:
      'Array of uids in backend database of sports for relate with a client',
  })
  @IsOptional()
  @IsArray()
  sportsUids?: string[];

  @ApiProperty({
    description:
      'Array of uids with additional info of bettypes for relate with a client',
  })
  @IsOptional()
  @IsArray()
  bettypesUids?: typeBettype[];

  @ApiProperty({
    description:
      'The limit of odds that an user can bet into one ticket or bet slip',
  })
  @IsOptional()
  @IsNumber()
  max_odds?: number;

  @ApiProperty({
    description:
      'The combination of outcomes by sport that the client allows to bet into one ticket or bet slip',
  })
  @IsOptional()
  combinations?: object;

  @ApiProperty({
    description: 'The ticket users required information for make a bet',
  })
  @IsOptional()
  ticketUsersInfo?: object[];
}
