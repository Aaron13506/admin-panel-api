import { Controller, ParseUUIDPipe } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreatePermissionDto } from './dto/create-permission-microservice';
import { AssingPermissionDto } from './dto/assing-permission-to-role-microservice';
import { UpdatePermissionDto } from './dto/update-permission-microservice';
import { PaginationDto } from './dto/pagination-dto';

@Controller('PERMISSIONS_SERVICE')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @MessagePattern('createPermissionMicroservice')
  create(@Payload() createPermissionDto: CreatePermissionDto) {
    return this.permissionsService.create(createPermissionDto);
  }

  @MessagePattern('findAllPermissionMicroservice')
  findAll(@Payload() paginationDto: PaginationDto) {
    return this.permissionsService.findAll(paginationDto);
  }

  @MessagePattern('findOnePermissionMicroservice')
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.findOne(id);
  }

  @MessagePattern('findPermissionsByRoleMicroservice')
  findByRole(@Payload('nameRole') nameRole: string) {
    return this.permissionsService.searchPermissionByRole(nameRole);
  }

  @MessagePattern('updatePermissionMicroservice')
  update(@Payload() updatePermissionDto: UpdatePermissionDto) {
    return this.permissionsService.update(updatePermissionDto);
  }

  @MessagePattern('assingPermissionToRole')
  assingPermissionToUser(
    @Payload() assingPermissionToUser: AssingPermissionDto,
  ) {
    return this.permissionsService.assingPermissionToUser(
      assingPermissionToUser,
    );
  }

  @MessagePattern('removePermissionMicroservice')
  remove(@Payload('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.delete(id);
  }
}
