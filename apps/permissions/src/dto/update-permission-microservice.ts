import { PartialType } from '@nestjs/mapped-types';
import { CreatePermissionDto } from './create-permission-microservice';
import { IsString } from 'class-validator';

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {
  @IsString()
  id: string;
}
