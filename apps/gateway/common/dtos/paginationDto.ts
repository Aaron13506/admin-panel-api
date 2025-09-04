import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsPositive } from 'class-validator';

export class paginationDto {
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  @ApiProperty({
    description: 'page',
    example: 1,
  })
  page?: number = 1;

  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  @ApiProperty({
    description: 'limit',
    example: 10,
  })
  limit?: number = 10;
}
