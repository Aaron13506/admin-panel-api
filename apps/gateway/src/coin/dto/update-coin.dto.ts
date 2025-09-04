import { PartialType } from '@nestjs/mapped-types';
import { CreateCoinDto } from './create-coin.dto';
import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCoinDto extends PartialType(CreateCoinDto) {
  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'DOLLAR',
  })
  name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'USD',
  })
  prefix: string;
}
