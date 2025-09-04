import { Controller, ParseUUIDPipe } from '@nestjs/common';
import { RolesService } from './roles.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateRoleDto } from './dto/create-role-microservice.dto';
import { UpdateRoleDto } from './dto/update-role-microservice.dto';
import { assingRoleToUserDto } from './dto/assing-role-to-user-microservice.dto';
import { paginationDto } from 'apps/gateway/common/dtos/paginationDto';

@Controller('ROLES_SERVICE')
export class RolesController {
  constructor(private readonly rolesMicroService: RolesService) {}

  @MessagePattern('createRoleMicroservice')
  create(@Payload() createRoleDto: CreateRoleDto) {
    return this.rolesMicroService.create(createRoleDto);
  }

  @MessagePattern('findAllRolesMicroservice')
  findAll(@Payload() paginationDto: paginationDto) {
    return this.rolesMicroService.findAll(paginationDto);
  }

  @MessagePattern('findOneRoleMicroservice')
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.rolesMicroService.findOne(id);
  }

  @MessagePattern('updateRoleMicroservice')
  update(@Payload() updateRoleDto: UpdateRoleDto) {
    return this.rolesMicroService.update(updateRoleDto);
  }

  @MessagePattern('assingRoleToUserMicroservice')
  assingRoleToUser(@Payload() assingRoleDto: assingRoleToUserDto) {
    return this.rolesMicroService.assingRoleToUser(assingRoleDto);
  }

  @MessagePattern('removeRoleMicroservice')
  remove(@Payload() id: string) {
    return this.rolesMicroService.remove(id);
  }
}
