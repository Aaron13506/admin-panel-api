import { Controller } from '@nestjs/common';
import { UsersService } from './users.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { createUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { paginationDto } from './dto/pagination.dto';

@Controller('USER_SERVICE')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern('createUserService')
  create(@Payload() createUserDto: createUserDto) {
    return this.usersService.create(createUserDto);
  }

  @MessagePattern('findAllUserService')
  findAll(@Payload() paginationDto: paginationDto) {
    return this.usersService.findAll(paginationDto);
  }

  @MessagePattern('findOneUserService')
  findOne(@Payload('id') id: number) {
    return this.usersService.findOne(id);
  }

  @MessagePattern('updateUserService')
  update(@Payload() updateUserDto: UpdateUserDto) {
    return this.usersService.update(updateUserDto);
  }

  @MessagePattern('removeUserService')
  remove(@Payload('id') id: number) {
    return this.usersService.remove(id);
  }
}
