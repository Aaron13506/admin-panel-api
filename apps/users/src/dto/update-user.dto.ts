import { IsNumber, IsPositive } from 'class-validator';
import { createUserDto } from './create-user.dto';
import { PartialType } from '@nestjs/mapped-types';
export class UpdateUserDto extends PartialType(createUserDto) {
  @IsNumber()
  @IsPositive()
  id: number;
}
