import { HttpStatus, Injectable } from '@nestjs/common';
import { SqlService } from '@app/sql';
import { CreateCoinDto } from './dto/create-coin-microservice.dto';
import { UpdateCoinDto } from './dto/update-coin-microservice.dto';
import { RpcException } from '@nestjs/microservices';
import { paginationDto } from './dto/pagination.dto';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
@Injectable()
export class CoinService {
  constructor(
    readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  //Create a new Currency
  async create(createCoinDto: CreateCoinDto) {
    const findPrefix = await this.prisma.currency.findUnique({
      where: { prefix: createCoinDto.prefix },
    });

    if (findPrefix) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Create New Currency',
        details: 'Currency',
        observations: 'Error, Prefix already Exist',
        model_type: 'Currency',
        model_id: -1,
      });

      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Prefix already exist',
      });
    }

    if (createCoinDto.prefix.length > 3) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Create New Currency',
        details: 'Currency',
        observations: 'Error, Prefix cannot be longer than 3 characters',
        model_type: 'Currency',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Prefix cannot be longer than 3 characters',
      });
    }
    const coin = await this.prisma.currency.create({
      data: {
        name: createCoinDto.name,
        prefix: createCoinDto.prefix,
        status: createCoinDto.status,
      },
    });

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Create New Currency',
      details: JSON.stringify(coin),
      observations: 'New Currency Created',
      model_type: 'Currency',
      model_id: coin.id,
    });
    return coin;
  }

  //Find all currencies
  async findAll(paginationDto: paginationDto) {
    const totalPages = await this.prisma.currency.count({
      where: { status: true },
    });

    const currentPage = paginationDto.page;

    const perPage = paginationDto.limit;
    const currencies = await this.prisma.currency.findMany({
      where: { status: true },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Currencies list',
      details: 'Currencies',
      observations: 'List of currencies',
      model_type: 'Currency',
      model_id: -1,
    });
    return { total: totalPages, page: currentPage, data: currencies };
  }

  async findOne(idCurrency: string) {
    const currency = await this.prisma.currency.findUnique({
      where: { uid: idCurrency },
    });

    if (!currency) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Currency Information',
        details: 'Currency by Id',
        observations: 'Error, Not found',
        model_type: 'Currency',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }
    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Currency Information',
      details: JSON.stringify(currency),
      observations: 'Currency Information by Id',
      model_type: 'Currency',
      model_id: -1,
    });
    return currency;
  }

  //update a currency information
  async update(updateCoinDto: UpdateCoinDto) {
    const { id: __, ...data } = updateCoinDto;

    const search = await this.prisma.currency.findUnique({
      where: { uid: updateCoinDto.id },
    });

    if (!search) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Update Currency Information',
        details: 'Currency by Id',
        observations: 'Error: Not found',
        model_type: 'Currency',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    const findPrefix = await this.prisma.currency.findUnique({
      where: { prefix: updateCoinDto.prefix },
    });

    if (findPrefix) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Update Currency Information',
        details: 'Currency by Id',
        observations: 'Error: Prefix already exist',
        model_type: 'Currency',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Prefix already exist',
      });
    }
    const coin = await this.prisma.currency.update({
      where: { uid: updateCoinDto.id },
      data: {
        name: updateCoinDto.name,
        prefix: updateCoinDto.prefix,
        status: updateCoinDto.status,
      },
    });
    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Update Currency Information',
      details: JSON.stringify(coin),
      observations: 'Currency Information Updated',
      model_type: 'Currency',
      model_id: coin.id,
    });
    return coin;
  }
  //Remove a currency
  async remove(id: string) {
    const search = await this.prisma.currency.findUnique({
      where: { uid: id },
      include: { clientUser: true, clientCurrencies: true },
    });

    if (!search) {
      //Register Operation
      await this.historicalNatsService.registrar({
        operation_type: 'Remove Currency',
        details: 'Currency by Id',
        observations: 'Error: Not found',
        model_type: 'Currency',
        model_id: -1,
      });
      return new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: 'Not found',
      });
    }

    if (search.clientCurrencies.length > 0 || search.clientUser.length > 0) {
      return new RpcException({
        status: HttpStatus.CONFLICT,
        message: 'Cannot remove this currency because it is referenced',
      });
    }

    const currency = await this.prisma.currency.delete({
      where: { uid: id },
    });

    //Register Operation
    await this.historicalNatsService.registrar({
      operation_type: 'Remove Currency Information',
      details: 'Currency by Id',
      observations: 'Change currency status to false',
      model_type: 'Currency',
      model_id: currency.id,
    });

    return currency;
  }
}
