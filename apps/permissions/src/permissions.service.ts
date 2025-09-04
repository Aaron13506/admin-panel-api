import { HttpStatus, Injectable } from '@nestjs/common';
import { CreatePermissionDto } from './dto/create-permission-microservice';
import { AssingPermissionDto } from './dto/assing-permission-to-role-microservice';
import { UpdatePermissionDto } from './dto/update-permission-microservice';
import { PaginationDto } from './dto/pagination-dto';
import { SqlService } from '@app/sql';
import { RpcException } from '@nestjs/microservices';
import { options } from 'joi';

@Injectable()
export class PermissionsService {
  constructor(readonly prisma: SqlService) {}
  async create(createPermissionDto: CreatePermissionDto) {
    const findName = await this.prisma.permissions.findUnique({
      where: { name: createPermissionDto.name },
    });

    if (findName) {
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Name already exist',
      });
    }

    const newPermission = await this.prisma.permissions.create({
      data: {
        name: createPermissionDto.name,
        description: createPermissionDto.description,
      },
    });

    return newPermission;
  }

  async findAll(paginationDto: PaginationDto) {
    const totalPages = await this.prisma.permissions.count({
      where: { status: true },
    });

    const currentPage = paginationDto.page;

    const perPage = paginationDto.limit;

    const permissions = await this.prisma.permissions.findMany({
      where: { status: true },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    return { total: totalPages, page: currentPage, data: permissions };
  }

  async findOne(idPermission: string) {
    const permission = await this.prisma.permissions.findUnique({
      where: { id: idPermission },
    });

    if (!permission) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    return permission;
  }

  async update(updatePermissionDto: UpdatePermissionDto) {
    const { id: __, ...data } = updatePermissionDto;

    const search = await this.prisma.permissions.findUnique({
      where: { id: updatePermissionDto.id },
    });

    if (!search) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    const findName = await this.prisma.permissions.findUnique({
      where: { name: updatePermissionDto.name },
    });

    if (findName) {
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Name already exist',
      });
    }

    const permission = await this.prisma.permissions.update({
      where: { id: updatePermissionDto.id },
      data: {
        name: updatePermissionDto.name,
        description: updatePermissionDto.description,
      },
    });

    return permission;
  }

  async assingPermissionToUser(assingPermissionDto: AssingPermissionDto) {
    let permissions = [];
    let permissionsToAdd = [];
    let permissionToRemove = [];
    const searchRole = await this.prisma.role.findUnique({
      where: { id: assingPermissionDto.idRole },
      include: { permissions: true },
    });

    if (!searchRole) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Role not found',
      });
    }

    const findPermissions = [...new Set(assingPermissionDto.idPermission)];

    for (const i of findPermissions) {
      const searchPermission = await this.prisma.permissions.findUnique({
        where: { id: i },
      });
      if (searchPermission) {
        permissions.push(searchPermission);
      } else {
        return new RpcException({
          status: HttpStatus.BAD_REQUEST,
          message: 'Permission not Found',
        });
      }
    }
    if (
      assingPermissionDto.option === 'remove' &&
      permissions.length > 0 &&
      searchRole.permissions.length > 0
    ) {
      for (const i of permissions) {
        const alreadyExist = searchRole.permissions.some(
          (items) => items.id === i.id,
        );
        if (alreadyExist) {
          permissionToRemove.push(i);
        } else {
          return new RpcException({
            status: HttpStatus.BAD_REQUEST,
            message: 'this permission do not exist in this role',
          });
        }
      }
      const role = await this.prisma.role.update({
        where: { id: searchRole.id },
        include: { permissions: true },
        data: {
          permissions: {
            disconnect: permissionToRemove.map((permission) => ({
              id: permission.id,
            })),
          },
        },
      });
      return role;
    }

    if (permissions.length > 0 && searchRole.permissions.length === 0) {
      searchRole.permissions = permissions;

      const role = await this.prisma.role.update({
        where: { id: searchRole.id },
        include: { permissions: true },
        data: {
          permissions: {
            connect: permissions.map((permission) => ({ id: permission.id })),
          },
        },
      });
      return role;
    } else if (permissions.length > 0 && searchRole.permissions.length > 0) {
      for (const i of permissions) {
        const alreadyExist = searchRole.permissions.some(
          (items) => items.id === i.id,
        );
        if (!alreadyExist) {
          permissionsToAdd.push(i);
        }
      }

      if (permissionsToAdd.length === 0) {
        return new RpcException({
          status: HttpStatus.BAD_REQUEST,
          message: 'All permissions already exist in this role',
        });
      }

      const role = await this.prisma.role.update({
        where: { id: searchRole.id },
        include: { permissions: true },
        data: {
          permissions: {
            connect: permissionsToAdd.map((permission) => ({
              id: permission.id,
            })),
          },
        },
      });
      return role;
    }
  }

  async searchPermissionByRole(roleName: string) {
    const role = await this.prisma.role.findUnique({
      where: { name: roleName },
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

  async delete(idPermission: string) {
    const searchPermission = await this.prisma.permissions.findUnique({
      where: { id: idPermission },
    });

    if (!searchPermission) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    const permission = await this.prisma.permissions.update({
      where: { id: idPermission },
      data: {
        status: false,
      },
    });
    return permission;
  }
}
