import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleDto } from './create-role-microservice.dto';
import { IsString } from 'class-validator';

export class UpdateRoleDto extends PartialType(CreateRoleDto) {
  @IsString()
  id: string;
}
