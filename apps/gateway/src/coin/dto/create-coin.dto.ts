import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateCoinDto {
  @IsString()
  @ApiProperty({
    example: 'DOLLAR',
  })
  name: string;

  @IsString()
  @ApiProperty({
    example: 'USD',
  })
  prefix: string;
}
