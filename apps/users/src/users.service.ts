import { SqlService } from '@app/sql';
import { HttpStatus, Injectable } from '@nestjs/common';
import { createUserDto } from './dto/create-user.dto';
import { RpcException } from '@nestjs/microservices';
import { UpdateUserDto } from './dto/update-user.dto';
import { userStatus } from '@prisma/client';
import { paginationDto } from './dto/pagination.dto';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  //Create a new User
  async create(createUserDto: createUserDto) {
    const findUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (findUser) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Create new User',
        details: 'New User',
        observations: 'Error: Email Already Exist',
        model_type: 'User',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Already exists',
      });
    }
    const password = await bcrypt.hash(createUserDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        name: createUserDto.name,
        password: password,
        country: createUserDto.country,
      },
    });
    const { password: __, ...info } = user;

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Create new User',
      details: JSON.stringify(user),
      observations: 'New User Created',
      model_type: 'User',
      model_id: user.id,
    });
    return info;
  }

  //Find All Users
  async findAll(paginationDto: paginationDto) {
    const totalPages = await this.prisma.user.count({
      where: { status: userStatus.Active },
    });

    const currentPage = paginationDto.page;

    const perPage = paginationDto.limit;
    const data = await this.prisma.user.findMany({
      where: { status: userStatus.Active },
      include: { role: { include: { permissions: true } } },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Users Information',
      details: 'Users Information List',
      observations: 'All Users Information',
      model_type: 'User',
      model_id: -1,
    });

    return { total: totalPages, page: currentPage, data: data };
  }

  //Find a user by id
  async findOne(idUser: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: idUser },
      include: { role: true },
    });

    if (!user) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'User Information',
        details: 'User Information',
        observations: 'Error: Not Found',
        model_type: 'User',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'User Information',
      details: JSON.stringify(user),
      observations: 'User Information by id',
      model_type: 'User',
      model_id: user.id,
    });

    return user;
  }
  //Update an user information
  async update(updateUserDto: UpdateUserDto) {
    const { id: __, ...data } = updateUserDto;

    const search = await this.prisma.user.findUnique({
      where: { id: updateUserDto.id },
    });

    if (!search) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Update User Information',
        details: 'User Information',
        observations: 'Error: User Not Found',
        model_type: 'User',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    const findUser = await this.prisma.user.findUnique({
      where: { email: updateUserDto.email },
    });

    if (findUser) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Update User Information',
        details: 'User Information',
        observations: 'Error: Email Already exists',
        model_type: 'User',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Already exists',
      });
    }

    const user = await this.prisma.user.update({
      where: { id: updateUserDto.id },
      data: {
        email: updateUserDto.email,
        name: updateUserDto.name,
        password: updateUserDto.password,
        country: updateUserDto.country,
      },
    });
    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Update User Information',
      details: JSON.stringify(user),
      observations: 'User Information Updated',
      model_type: 'User',
      model_id: user.id,
    });
    return user;
  }
  //Remove user
  async remove(idUser: number) {
    const search = await this.prisma.user.findUnique({
      where: { id: idUser },
    });

    if (!search) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Update User Information',
        details: 'User Information',
        observations: 'Error: User Not Found',
        model_type: 'User',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }
    const user = await this.prisma.user.update({
      where: { id: idUser },
      data: {
        status: userStatus.Inactive,
      },
    });

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Update User Information',
      details: JSON.stringify(user),
      observations: 'User status change to Inactive',
      model_type: 'User',
      model_id: user.id,
    });
    return user;
  }
  //Active user
  async activateAnUser(idUser: number) {
    await this.findOne(idUser);
    return this.prisma.user.update({
      where: { id: idUser },
      data: {
        status: userStatus.Active,
      },
    });
  }
}
