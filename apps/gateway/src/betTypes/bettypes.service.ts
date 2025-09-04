/**
 * Service for manage bet types.
 *
 * @module BetTypesService
 * @author rosellpp <rpupopolanco@gmail.com>
 */

import { SqlService } from '@app/sql';
import { Injectable, NotFoundException } from '@nestjs/common';
import { BetType, Prisma } from '@prisma/client';
import { PaginatedResult } from 'apps/gateway/common/interfaces/paginate';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import {
  CreateBetTypeDto,
  DestroyBetTypeDto,
  UpdateBetTypeDto,
} from './dtos/bettypes.dtos';

const includeQuery = {
  select: {
    id: true,
    uid: true,
    name: true,
    active: true,
    betTypeTemplate: {
      select: {
        uid: true,
        name: true,
        text1: true,
        textx: true,
        text2: true,
        type1: true,
        typex: true,
        type2: true,
        time: true,
        created_at: true,
      },
    },
    created_at: true,
  },
} as const;

@Injectable()
export class BetTypesService {
  constructor(
    private readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  /**
   * Obtain a list of all bet types available in the system
   *
   * @param query The query parameters
   */
  async findAll(query: {
    page: number;
    pageSize: number;
  }): Promise<PaginatedResult<BetType>> {
    const where: Prisma.BetTypeWhereInput = {};

    const [total, bettypes] = await Promise.all([
      this.prisma.betType.count({ where }),
      this.prisma.betType.findMany({
        where,
        ...includeQuery,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        orderBy: { created_at: 'desc' },
      }),
    ]);

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'list bettypes',
      details: 'bettypes',
      observations: `List of bet types with pagination: page ${query.page}, pageSize ${query.pageSize}`,
      model_type: 'BetType',
      model_id: -1,
    });

    return {
      statusCode: 200,
      message: 'Ok',
      list: bettypes as any,
      meta: {
        total,
        page: query.page,
        pageSize: query.pageSize,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  /**
   * Register a new bet type into db
   *
   * @param bettype: CreateBetTypeDto
   */
  async create(bettype: CreateBetTypeDto): Promise<BetType> {
    const { betTypeTemplateUid, ...betTypeData } = bettype;

    let betTypeTemplate = null;

    // Validate if the betTypeTemplateId is provided and exists
    if (betTypeTemplateUid) {
      betTypeTemplate = await this.prisma.betTypeTemplate.findUnique({
        where: {
          uid: betTypeTemplateUid,
        },
      });
    }

    const newBetType = await this.prisma.betType.create({
      data: {
        ...betTypeData,
        ...(betTypeTemplate && {
          betTypeTemplate: {
            connect: { id: betTypeTemplate.id },
          },
        }),
      },
    });

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'create bettypes',
      details: 'bettypes',
      observations: `Registering bettype with data: ${JSON.stringify(bettype)}`,
      model_type: 'BetType',
      model_id: newBetType.id,
    });

    const { id, ...rest } = newBetType;
    console.log(id);

    return rest as BetType;
  }

  /**
   * Obtain a bet type information
   *
   * @param bettypeUid: string The bettype uid
   */
  async find(bettypeUid: string): Promise<BetType> {
    // Take the bettype by uid
    const bt = await this.prisma.betType.findFirst({
      where: {
        uid: bettypeUid,
      },
      ...includeQuery,
    });

    if (!bt) {
      throw new NotFoundException(`Bet Type with ID ${bettypeUid} not found.`);
    }

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'get bettypes',
      details: 'bettypes',
      observations: `Get a bet type : ${JSON.stringify(bt)}`,
      model_type: 'BetType',
      model_id: bt.id,
    });

    const { id, ...rest } = bt;
    console.log(id);

    return rest as any;
  }

  /**
   * Update a bet type information on db
   *
   * @param bettype: UpdateBetTypeDto
   */
  async update(bettype: UpdateBetTypeDto): Promise<BetType> {
    // Take the bettype by uid
    const betTypeToUpdate = await this.prisma.betType.findFirst({
      where: {
        uid: bettype.uid,
      },
    });

    if (!betTypeToUpdate) {
      throw new NotFoundException(`Bet Type with ID ${bettype.uid} not found.`);
    }

    const { betTypeTemplateUid, ...dataForUpdate } = bettype;
    let betTypeTemplate = null;

    // Validate if the betTypeTemplateId is provided and exists
    if (betTypeTemplateUid) {
      betTypeTemplate = await this.prisma.betTypeTemplate.findUnique({
        where: {
          uid: betTypeTemplateUid,
        },
      });

      // if (!betTypeTemplate) {
      //   throw new NotFoundException(
      //     `Bet Type Template with UID ${betTypeTemplateUid} not found.`,
      //   );
      // }
    }

    const updated = await this.prisma.betType.update({
      where: {
        id: betTypeToUpdate.id,
      },
      data: {
        ...dataForUpdate,
        ...(betTypeTemplate && {
          betTypeTemplate: {
            connect: { id: betTypeTemplate.id },
          },
        }),
      },
    });

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'update bettypes',
      details: 'bettypes',
      observations: `Updating bettype with data: ${JSON.stringify(bettype)}`,
      model_type: 'BetType',
      model_id: betTypeToUpdate.id,
    });

    const { id, ...rest } = updated;
    console.log(id);

    return rest as BetType;
  }

  /**
   * Delete a bet type from db
   *
   * @param bettype: DestroyBetTypeDto
   */
  async destroy(bettype: DestroyBetTypeDto): Promise<BetType> {
    // Take the bettype by uid
    const betTypeToDelete = await this.prisma.betType.findFirst({
      where: {
        uid: bettype.uid,
      },
    });

    if (!betTypeToDelete) {
      throw new NotFoundException(`Bet Type with ID ${bettype.uid} not found.`);
    }

    const deleted = await this.prisma.betType.delete({
      where: {
        id: betTypeToDelete.id,
      },
    });

    // Register the operation
    this.historicalNatsService.registrar({
      operation_type: 'destroy bettypes',
      details: 'bettypes',
      observations: `Deleting bettype with data: ${JSON.stringify(deleted)}`,
      model_type: 'BetType',
      model_id: deleted.id,
    });

    const { id, ...rest } = deleted;
    console.log(id);

    return rest as BetType;
  }
}
