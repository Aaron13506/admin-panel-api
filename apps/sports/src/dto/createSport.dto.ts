import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateSportDto {
  @IsString()
  @ApiProperty({
    name: 'name',
    description: 'name Sport',
  })
  name: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    name: 'cursor',
    description: 'Sport cursor',
  })
  cursor?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    name: 'flag',
    description: 'Sport flag',
  })
  flag?: string;

  @IsOptional()
  @IsObject()
  @ApiProperty({
    description: 'Translate',
    example: { language_code: '2598' },
  })
  translate?: object;
}
