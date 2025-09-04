/**
 * Format the data for operate a user wallet balance
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class OperateUserWalletDto {
  @ApiProperty({
    description: `The universally unique identifier (uuid) of the client to which the user belongs`,
    example: `c288ba30-3faa-4e6d-9de4-77768191a7fe`,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  client_uid?: string;

  @ApiProperty({
    description: `The user client token or unique identificator`,
    example: `1qaz-2wsx-3edcvfr4-5tgbnhy6ujmki8`,
  })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    description: `The amount to increase or decrease the user wallet balance`,
    example: 5,
  })
  @IsNumber()
  @IsNotEmpty()
  amount: number;
}
