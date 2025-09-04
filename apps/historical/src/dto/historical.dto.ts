import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsJSON,
  IsNumber,
  IsPositive,
} from 'class-validator';

export class RegisterHistoricalDto {
  @ApiProperty({
    description: `The operation performed in the app`,
    example: `client inserted`,
  })
  @IsString()
  @IsNotEmpty()
  operation_type: string;

  @ApiProperty({
    description: `JSON of details of the action taken`,
    example: `{ token:'2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7', amount: 5 }`,
  })
  @IsString()
  @IsJSON()
  @IsOptional()
  details?: string;

  @ApiProperty({
    description: `Additional information about the operation`,
    example: `Credit for user for win the ticket #1b25652`,
  })
  @IsString()
  @IsOptional()
  observations?: string;

  @ApiProperty({
    description: `The name of the model related to the operation`,
    example: `Client`,
  })
  @IsString()
  @IsOptional()
  model_type?: string;

  @ApiProperty({
    description: `The id of the model related to the operation`,
    example: 1,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  model_id?: number;

  @ApiProperty({
    description: `An extra information about the action`,
  })
  @IsJSON()
  @IsOptional()
  extra_data?: string;
}
