/**
 * Controller for manage bet types.
 * This controller handles the creation, retrieval, updating, and deletion of bet types.
 * It interacts with the BetTypesService to perform these operations.
 *
 * @module BetTypesController
 * @author rosellpp <rpupopolanco@gmail.com>
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BetTypesService } from './bettypes.service';
import {
  CreateBetTypeDto,
  DestroyBetTypeDto,
  UpdateBetTypeDto,
} from './dtos/bettypes.dtos';
import { Response } from 'express';
@ApiTags('Bets Types')
@Controller('v1/bettypes')
export class BetTypesController {
  constructor(private readonly bettypesService: BetTypesService) {}

  /**
   * Obtain a list of all bet types available in the system
   */
  @Get()
  @ApiOperation({
    summary: 'Obtain a list of all bet types available in the system',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'The page number to list',
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    description: 'The number of items to display per page',
  })
  getBetTypes(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
  ) {
    try {
      const filter: any = {};
      page = parseInt(page as any);
      pageSize = parseInt(pageSize as any);

      filter.page = isNaN(page) || page < 1 ? 1 : page;
      filter.pageSize = isNaN(pageSize) || pageSize < 1 ? 10 : pageSize;

      return this.bettypesService.findAll(filter);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Register a new bettype into application
   *
   * @param betType The new BetType data
   * @returns The new BetType data
   */
  @Post()
  @ApiOperation({
    summary: 'Register a new bet type into application',
  })
  @ApiBody({
    type: CreateBetTypeDto,
    required: true,
    description: 'The necesary data for create a bet type',
  })
  @ApiBody({
    type: Object,
    description: 'The information for register a new bet type',
    examples: {
      'Example data for create a bet type': {
        value: {
          name: 'Under/Over',
          active: true,
          betTypeTemplateUid: '2826d063-c221-4ea4-a743-56ae50609139',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The new bet type data',
    content: {
      'application/json': {
        examples: {
          'Created bet type response': {
            value: {
              uid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
              name: 'Under/Over',
              active: true,
              betTypeTemplateId: null,
              created_at: '2025-06-03T15:51:32.331Z',
            },
          },
        },
      },
    },
  })
  async createBetType(@Body() bettype: CreateBetTypeDto, @Res() res: Response) {
    try {
      console.log(`gateway createBetType`, bettype);

      const response = await this.bettypesService.create(bettype);

      return res.status(HttpStatus.CREATED).send(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtain a bet type information
   */
  @Get(`/:uid`)
  @ApiOperation({
    summary: 'Obtain a bet type information',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet type universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The bet type data',
    content: {
      'application/json': {
        examples: {
          'The bet type response': {
            value: {
              uid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
              name: 'Under/Over',
              active: true,
              betTypeTemplateId: null,
              created_at: '2025-06-03T15:51:32.331Z',
            },
          },
        },
      },
    },
  })
  getBetType(@Param('uid') bettypeUid: string) {
    try {
      return this.bettypesService.find(bettypeUid);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update a bet type information on db
   *
   * @param betType The BetType data
   * @returns The BetType data
   */
  @Patch(`/:uid`)
  @ApiOperation({
    summary: 'Update a bet type information on database',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet type universally unique identifier (uuid)',
  })
  @ApiBody({
    type: Object,
    description: 'The information for update a bet type',
    examples: {
      'Example data for update a bet type': {
        value: {
          name: 'Asian Handicap',
          active: true,
          betTypeTemplateUid: '2826d063-c221-4ea4-a743-56ae50609139',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The bet type data',
    content: {
      'application/json': {
        examples: {
          'Updated bet type response': {
            value: {
              uid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
              name: 'Under/Over',
              active: true,
              betTypeTemplateId: null,
              created_at: '2025-06-03T15:51:32.331Z',
            },
          },
        },
      },
    },
  })
  async updateBetType(
    @Param('uid') bettypeUid: string,
    @Body() bettype: UpdateBetTypeDto,
  ) {
    try {
      bettype.uid = bettypeUid;
      console.log(`gateway updateBetType`, bettype);

      return this.bettypesService.update(bettype);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Destroy a bet type from db
   *
   * @param betTypeUid: string The BetType uid
   * @returns The BetType data
   */
  @Delete(`/:uid`)
  @ApiOperation({
    summary: 'Destroy a bet type from database',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet type universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The bet type data',
    content: {
      'application/json': {
        examples: {
          'Updated bet type response': {
            value: {
              uid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
              name: 'Under/Over',
              active: true,
              betTypeTemplateId: null,
              created_at: '2025-06-03T15:51:32.331Z',
            },
          },
        },
      },
    },
  })
  async destroyBetType(@Param('uid') bettypeUid: string) {
    try {
      console.log(`gateway destroyBetType`, bettypeUid);

      const bettype: DestroyBetTypeDto = {
        uid: bettypeUid,
      };

      return this.bettypesService.destroy(bettype);
    } catch (error) {
      throw error;
    }
  }
}
