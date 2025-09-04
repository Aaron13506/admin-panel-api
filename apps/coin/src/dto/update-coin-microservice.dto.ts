import { PartialType } from '@nestjs/mapped-types';
import { CreateCoinDto } from './create-coin-microservice.dto';
import { IsString } from 'class-validator';

export class UpdateCoinDto extends PartialType(CreateCoinDto) {
  @IsString()
  id: string;
}
