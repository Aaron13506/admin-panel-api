import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { any } from 'joi';

/**
 * Interface for validating params in request for finish a bet
 */
export interface SingleBetPayload {
  type: 'single';
  odds: { [key: string]: number };
  qty?: number;
  currencyUid: string;
  ticketUsersInfo?: object; // For ticket user required information
}

export interface ComboBetPayload {
  type: 'combo';
  odds: string[];
  qty: number;
  currencyUid: string;
  ticketUsersInfo?: object; // For ticket user required information
}

export type FinishBettingPayload = SingleBetPayload | ComboBetPayload;

export class FinishBettingPayloadDto {
  @ApiProperty({
    description: 'The type of the bet, either single or combo',
    example: 'single',
    required: true,
    type: String,
  })
  @IsString()
  type: 'single' | 'combo';

  @ApiProperty({
    description: 'Array or object by case of odds Ids into bet bet shopcart',
    example: [
      ['oddsId1', 'oddsId2'],
      // or
      {
        '`oddsId1`': 1.5,
        '`oddsId2`': 2.0,
      },
    ],
    required: true,
    type: any,
  })
  odds: Array<string> | object;

  @ApiProperty({
    description: 'The total amount to bet',
    example: 2.5,
    required: true,
    type: Number,
  })
  @IsNumber()
  @IsOptional()
  qty?: number;

  @ApiProperty({
    description: 'The currency of the bet',
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    required: false,
    type: String,
  })
  @IsString()
  currencyUid: string;
}
