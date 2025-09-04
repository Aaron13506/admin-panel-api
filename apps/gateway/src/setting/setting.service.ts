import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { SqlService } from '@app/sql';
import { RpcException } from '@nestjs/microservices';
import { PaginationDto } from 'apps/permissions/src/dto/pagination-dto';

@Injectable()
export class SettingService {
  constructor(readonly prisma: SqlService) {}
  async create(createSettingDto: CreateSettingDto) {
    const findName = await this.prisma.setting.findUnique({
      where: { templateName: createSettingDto.templateName },
    });

    if (findName) {
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Name already exist',
      });
    }

    const setting = await this.prisma.setting.create({
      data: {
        templateName: createSettingDto.templateName,
        themes: createSettingDto.themes,
      },
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'Ok',
      data: setting,
    };
  }

  async findAll(paginationDto: PaginationDto) {
    const totalPages = await this.prisma.setting.count({
      where: { status: true },
    });
    const currentPage = paginationDto.page;

    const perPage = paginationDto.limit;

    const data = await this.prisma.setting.findMany({
      where: { status: true },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'Ok',
      data: data,
      meta: {
        total: totalPages,
        page: currentPage,
        pageSize: perPage,
        totalPages: Math.ceil((totalPages || 0) / perPage),
      },
    };
  }

  async findOne(id: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { id: id },
    });

    if (!setting) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }
    return {
      statusCode: HttpStatus.OK,
      message: 'Ok',
      data: setting,
    };
  }

  async update(idSetting: string, updateSettingDto: UpdateSettingDto) {
    const { id: __, ...data } = updateSettingDto;
    console.log(__, data);

    const searchSetting = await this.prisma.setting.findUnique({
      where: { id: idSetting },
    });

    if (!searchSetting) {
      return new RpcException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    if (updateSettingDto.templateName != searchSetting.templateName) {
      const findName = await this.prisma.setting.findUnique({
        where: { templateName: updateSettingDto.templateName },
      });

      if (findName) {
        return new RpcException({
          statusCode: HttpStatus.CONFLICT,
          message: 'Name already exist',
        });
      }
    }

    const finalSetting = [
      ...new Set([...updateSettingDto.themes, ...searchSetting.themes]),
    ];

    const setting = await this.prisma.setting.update({
      where: { id: idSetting },
      data: {
        templateName: updateSettingDto.templateName,
        themes: finalSetting,
      },
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'Ok',
      data: setting,
    };
  }

  async remove(id: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { id: id },
    });

    if (!setting) {
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }
    await this.prisma.setting.delete({
      where: { id: id },
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'Ok',
      data: setting,
    };
  }
}
