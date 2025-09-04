import { SqlService } from '@app/sql';
import { HttpStatus, Injectable } from '@nestjs/common';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { PaginationDto } from './dto/pagination.dto';
import { CreateRoleDto } from './dto/create-role-microservice.dto';
import { UpdateRoleDto } from './dto/update-role-microservice.dto';
import { RpcException } from '@nestjs/microservices';
import { assingRoleToUserDto } from './dto/assing-role-to-user-microservice.dto';

@Injectable()
export class RolesService {
  constructor(
    readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}
  async create(createRoleDto: CreateRoleDto) {
    const findName = await this.prisma.role.findUnique({
      where: { name: createRoleDto.name },
    });

    if (findName) {
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Name already exist',
      });
    }
    const newRole = await this.prisma.role.create({
      data: {
        name: createRoleDto.name,
        description: createRoleDto.description,
        type: createRoleDto.type,
      },
    });

    return newRole;
  }

  async findAll(paginationDto: PaginationDto) {
    const totalPages = await this.prisma.role.count({
      where: { status: true },
    });

    const currentPage = paginationDto.page;

    const perPage = paginationDto.limit;

    const roles = await this.prisma.role.findMany({
      where: { status: true },
      include: { permissions: true },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    return { total: totalPages, page: currentPage, data: roles };
  }

  async findOne(idRole: string) {
    const role = await this.prisma.role.findUnique({
      where: { id: idRole },
      include: { permissions: true },
    });

    if (!role) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    return role;
  }

  async update(updateRoleDto: UpdateRoleDto) {
    const { id: __, ...data } = updateRoleDto;

    const search = await this.prisma.role.findUnique({
      where: { id: updateRoleDto.id },
    });

    if (!search) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    const findName = await this.prisma.role.findUnique({
      where: { name: updateRoleDto.name },
    });

    if (findName) {
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Name already exist',
      });
    }

    const role = await this.prisma.role.update({
      where: { id: updateRoleDto.id },
      data: {
        name: updateRoleDto.name,
        description: updateRoleDto.description,
        type: updateRoleDto.type,
      },
    });

    return role;
  }

  async assingRoleToUser(assingRoleDto: assingRoleToUserDto) {
    const searchUser = await this.prisma.user.findUnique({
      where: { id: assingRoleDto.idUser },
    });

    const role = await this.prisma.role.findUnique({
      where: { id: assingRoleDto.idRole },
    });

    if (!role) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Role not found',
      });
    }

    if (!searchUser) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'User not found',
      });
    }

    if (assingRoleDto.removeRole === true) {
      const user = await this.prisma.user.update({
        where: { id: assingRoleDto.idUser },
        include: { role: true },
        data: {
          roleId: null,
        },
      });
      return user;
    }

    const user = await this.prisma.user.update({
      where: { id: assingRoleDto.idUser },
      include: { role: true },
      data: {
        roleId: role.id,
      },
    });

    return user;
  }
  async remove(idRole: string) {
    const search = await this.prisma.role.findUnique({
      where: { id: idRole },
    });

    if (!search) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    const role = await this.prisma.role.update({
      where: { id: idRole },
      data: {
        status: false,
      },
    });
    return role;
  }
}
