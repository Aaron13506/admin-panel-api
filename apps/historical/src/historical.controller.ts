/**
 * Controller for manage the historical logic
 */

import { Controller, Logger } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { SqlService } from '@app/sql';
import { RegisterHistoricalDto } from './dto/historical.dto';
import { PaginatedResult } from 'apps/gateway/common/interfaces/paginate';
import { HistoryActions, Prisma } from '@prisma/client';

@Controller()
export class HistoricalMicroserviceController {
  private readonly logger = new Logger(HistoricalMicroserviceController.name);

  constructor(private readonly prisma: SqlService) {}

  @EventPattern('historical.register')
  async handleHistoricalRegister(data: RegisterHistoricalDto): Promise<void> {
    this.logger.debug(
      `Received historical.register event with data: ${JSON.stringify(data)}`,
    );

    try {
      await this.prisma.historyActions.create({
        data: data,
      });
      this.logger.debug('Historical action registered successfully');
    } catch (error) {
      this.logger.error(
        `Error registering historical action: ${error.message}`,
      );
      throw error;
    }
  }

  @EventPattern('historical.getActions')
  async getHistoricalActions(params: {
    filter: any;
    page: number;
    pageSize: number;
  }): Promise<PaginatedResult<HistoryActions>> {
    this.logger.debug(
      `Received historical.getActions event with params: ${JSON.stringify(params)}`,
    );

    const { filter, page = 1, pageSize = 10 } = params;

    const where: Prisma.HistoryActionsWhereInput = {};

    if (filter?.model_type) {
      where.model_type = {
        contains: filter.model_type,
        mode: 'insensitive',
      };
    }

    try {
      const [total, actions] = await Promise.all([
        this.prisma.historyActions.count({ where }),
        this.prisma.historyActions.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { created_at: 'desc' },
        }),
      ]);

      return {
        statusCode: 200,
        message: 'ok',
        list: actions,
        meta: {
          total: total,
          page: page,
          pageSize: pageSize,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    } catch (error) {
      this.logger.error(
        `Error retrieving historical actions: ${error.message}`,
      );
      throw error;
    }
  }
}
