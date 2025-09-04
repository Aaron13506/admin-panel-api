import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateCoinDto {
  @IsString()
  @ApiProperty({
    description: 'Currency name',
    example: 'Dollar',
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Currency name',
    example: 'USD',
  })
  prefix: string;

  @IsOptional()
  @IsBoolean()
  status: boolean = true;
}
