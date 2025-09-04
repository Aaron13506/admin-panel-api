import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

/**
 * Interface for validating odd values in an event.
 * This interface defines the structure for validating odd values,
 */
export class ValidateOddPayload {
  @ApiProperty({
    description: 'Array of odds Ids to add into bet shopcart',
    example: ['oddsId1', 'oddsId2'],
    required: true,
    type: Array<string>,
  })
  @IsArray()
  @ArrayMinSize(1)
  oddsIds: Array<string>;

  @ApiProperty({
    description: 'The total amount to bet',
    example: 2.5,
    required: true,
    type: Number,
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'The currency of the bet',
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  currencyUid?: string;
}
