import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBannerDto {
  @IsString()
  @ApiProperty({
    description: 'Banner name',
    example: 'Match of the Day',
  })
  name: string;

  @IsString()
  @ApiProperty({
    description: 'Uid of file storaged into s2 and saved in db',
    example: '75975ae7-6e8c-43e9-a8bd-7931bc13b0b3',
  })
  coverImage: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Event Id',
    example: 'xmxa04npo9ujxav6o6fgeejz',
  })
  event?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Redirect link if event is null',
    example: 'http://example.com/banner-redirect',
  })
  url?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({
    description: 'Banner Position',
    example: 2,
  })
  position?: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    description: 'Main',
    example: true,
  })
  main?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    description: 'Banner Rotating',
    example: true,
  })
  rotary?: boolean;
}

export class UpdateBanerDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'Banner name',
    example: 'Match of the Day',
  })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'Uid of file storaged into s2 and saved in db',
    example: '75975ae7-6e8c-43e9-a8bd-7931bc13b0b3',
  })
  coverImage?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'Event Id',
    example: 'xmxa04npo9ujxav6o6fgeejz',
  })
  event?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Redirect link if event is null',
    example: 'http://example.com/banner-redirect',
  })
  url?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({
    description: 'Banner Position',
    example: 2,
  })
  position?: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    description: 'Main',
    example: true,
  })
  main?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    description: 'Banner Rotating',
    example: true,
  })
  rotary?: boolean;
}
