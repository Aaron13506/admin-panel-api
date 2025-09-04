import { CreateOutcomeDto } from './createOutcomeDto';
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOutcomeDto extends CreateOutcomeDto {
  @IsString()
  @ApiProperty({
    name: 'id',
    required: false,
    description: 'The id of the outcome',
  })
  id: string;
}
