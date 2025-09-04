import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, MAX_LENGTH } from 'class-validator';

export class CreateSportConfigByClientDto {
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Sports Ids',
    example: [
      'd4ccmvl7v5t22jjqg125pbp9',
      'br1k1tdpxmw4zsgp4yq8yn84',
      't30kl4xk9q7r4sels4k0u2an',
    ],
  })
  sportsIds: string[];

  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Promoted Sports Ids',
    example: [
      'tmy6u3701vlchokcc04qjx5t',
      'hfec4e1uxb9gxi304k4axzun',
      'm53wcwmsrd0qz9t1v680cybi',
    ],
  })
  promotedSports: string[];
}

export class putPromotedSportConfigDto {
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Sports Ids',
    example: [
      'd4ccmvl7v5t22jjqg125pbp9',
      'br1k1tdpxmw4zsgp4yq8yn84',
      't30kl4xk9q7r4sels4k0u2an',
    ],
  })
  sportsIds: string[];
}

export class orderSportConfigDto {
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({
    description: 'Sports Ids',
    example: [
      'd4ccmvl7v5t22jjqg125pbp9',
      'br1k1tdpxmw4zsgp4yq8yn84',
      't30kl4xk9q7r4sels4k0u2an',
    ],
  })
  newOrder: string[];
}
