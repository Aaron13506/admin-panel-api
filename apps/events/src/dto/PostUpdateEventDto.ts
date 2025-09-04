import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class PostUpdateEventDto {
  /*   @IsString()
  @ApiProperty({
    name: 'id',
    description: 'ID of event to updte',
  })
  id: string; */

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'name',
    description: 'new name for the event',
  })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'status',
    description: 'new status for the event',
  })
  status?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'startDate',
    description: 'new start date for the event',
  })
  startDate?: Date;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'sport',
    description: 'new sport for the event',
  })
  sport?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'league',
    description: 'new league for the event',
  })
  league?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'home',
    description: 'new home team for the event',
  })
  home?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'away',
    description: 'new away team for the event',
  })
  away?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'country',
    description: 'new country for the event',
  })
  country?: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({
    name: 'promoted',
    description: 'make event promoted or not',
  })
  promoted?: boolean;

  @IsOptional()
  @IsObject()
  @ApiProperty({
    description: 'CustomFieldsByClient',
    example: {
      clientUid: 'ac4d370f-df5d-4362-a9a6-e0882403cca6',
      isActive: true,
      promoted: true,
      startDate: 'string',
      outcomes: [
        {
          id: 'string',
          isActive: true,
          type: 'string',
          name: 'string',
          odds: [
            {
              id: 'string',
              order: 'string',
              priceDecimal: 'string',
              priceAmerican: 'string',
              bet: 'string',
              handicap: 'string',
              line: 'string',
              isActive: true,
              select: {
                text: 'ND - TEXT',
                type: 'ND - TYPE',
                time: 'ND - TIME',
              },
            },
          ],
        },
      ],
    },
  })
  customFields?: object;
}
