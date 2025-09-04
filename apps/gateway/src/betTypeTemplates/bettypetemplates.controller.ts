/**
 * Controller for manage bet types templates.
 * This controller handles the creation, retrieval, updating, and deletion of bet types templates.
 * It interacts with the BetTypeTemplatesService to perform these operations.
 *
 * @module BetTypeTemplatesController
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
import { BetTypeTemplatesService } from './bettypetemplates.service';
import {
  CreateBetTypeTemplateDto,
  UpdateBetTypeTemplateDto,
  DestroyBetTypeTemplateDto,
} from './dtos/bettypestemplates.dtos';
import { Response } from 'express';

@ApiTags('Bets Types Templates')
@Controller('v1/bettypestemplates')
export class BetTypeTemplatesController {
  constructor(
    private readonly bettypestemplateService: BetTypeTemplatesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Obtain a list of all bet types templates available in the system',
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

      return this.bettypestemplateService.findAll(filter);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Register a new bettypetemplate into application
   *
   * @param betTypeTemplate: CreateBetTypeTemplateDto The new BetTypeTemplate data
   * @returns The new BetTypeTemplate data
   */
  @Post()
  @ApiOperation({
    summary: 'Register a new bet type template into application',
  })
  @ApiBody({
    type: CreateBetTypeTemplateDto,
    required: true,
    description: 'The necesary data for create a bet type template',
  })
  @ApiBody({
    type: Object,
    description: 'The information for register a new bet type template',
    examples: {
      'Example data for create a bet type template': {
        value: {
          name: 'Template for Under/Over',
          text1: 'More than %s',
          type1: 'Pluss',
          textx: '',
          typex: '',
          text2: 'Less than %s',
          type2: 'Minus',
          time: 'Half time',
          translations: {
            en_EN: {
              text1: 'More than %s',
              type1: 'Pluss',
              textx: 'Some text',
              typex: 'Some type',
              text2: 'Less than %s',
              type2: 'Minus',
              time: 'First time',
            },
            fr_FR: {
              text1: 'Plus de %s',
              type1: 'Pluss',
              textx: 'Quelque texte',
              typex: 'Quel type',
              text2: 'Moins de %s',
              type2: 'Moins',
              time: 'Première fois',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The new bet type template data',
    content: {
      'application/json': {
        examples: {
          'Created bet type template response': {
            value: {
              uid: 'fedf2b28-ea2d-4fcb-bb9a-aa60ce0212c5',
              name: 'Template for Under/Over',
              text1: 'More than %s',
              textx: null,
              text2: 'Less than %s',
              type1: 'Pluss',
              typex: null,
              type2: 'Minus',
              time: 'Half time',
              active: true,
              created_at: '2025-06-03T20:51:38.746Z',
            },
          },
        },
      },
    },
  })
  async createBetTypeTemplate(
    @Body() bettypetemplate: CreateBetTypeTemplateDto,
    @Res() res: Response,
  ) {
    try {
      console.log(`gateway createBetTypeTemplate`, bettypetemplate);

      const response =
        await this.bettypestemplateService.create(bettypetemplate);

      return res.status(HttpStatus.CREATED).send(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtain a bet type template information
   */
  @Get(`/:uid`)
  @ApiOperation({
    summary: 'Obtain a bet type template information',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet type template universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The bet type template data',
    content: {
      'application/json': {
        examples: {
          'The bet type template response': {
            value: {
              uid: 'fedf2b28-ea2d-4fcb-bb9a-aa60ce0212c5',
              name: 'Template for Under/Over',
              text1: 'More than %s',
              textx: null,
              text2: 'Less than %s',
              type1: 'Pluss',
              typex: null,
              type2: 'Minus',
              time: 'Half time',
              active: true,
              created_at: '2025-06-03T20:51:38.746Z',
            },
          },
        },
      },
    },
  })
  getBetTypeTemplate(@Param('uid') bettypetemplateUid: string) {
    try {
      return this.bettypestemplateService.find(bettypetemplateUid);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update a bettypetemplate information into application
   *
   * @param betTypeTemplate: UpdateBetTypeTemplateDto The BetTypeTemplate data
   * @returns The updated BetTypeTemplate data
   */
  @Patch(`/:uid`)
  @ApiOperation({
    summary: 'Update a bet type template into application',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet type template universally unique identifier (uuid)',
  })
  @ApiBody({
    type: Object,
    description: 'The information for update a bet type template',
    examples: {
      'Example data for update a bet type template': {
        value: {
          name: 'Plantilla para tipo de apuesta Under/Over',
          text1: 'Más de %l',
          type1: 'Más',
          textx: 'Empate',
          typex: 'Igual',
          text2: 'Menos de %l',
          type2: 'Menos',
          time: 'Medio tiempo',
          translations: {
            en_EN: {
              text1: 'More than %s',
              type1: 'Pluss',
              textx: 'Some text',
              typex: 'Some type',
              text2: 'Less than %s',
              type2: 'Minus',
              time: 'First time',
            },
            fr_FR: {
              text1: 'Plus de %s',
              type1: 'Pluss',
              textx: 'Quelque texte',
              typex: 'Quel type',
              text2: 'Moins de %s',
              type2: 'Moins',
              time: 'Première fois',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The updated bet type template data',
    content: {
      'application/json': {
        examples: {
          'Updated bet type template response': {
            value: {
              uid: 'fedf2b28-ea2d-4fcb-bb9a-aa60ce0212c5',
              name: 'Template for Under/Over',
              text1: 'More than %s',
              textx: null,
              text2: 'Less than %s',
              type1: 'Pluss',
              typex: null,
              type2: 'Minus',
              time: 'Half time',
              active: true,
              created_at: '2025-06-03T20:51:38.746Z',
            },
          },
        },
      },
    },
  })
  async updateBetTypeTemplate(
    @Param('uid') bettypetemplateUid: string,
    @Body() bettypetemplate: UpdateBetTypeTemplateDto,
  ) {
    try {
      bettypetemplate.uid = bettypetemplateUid;
      console.log(`gateway updateBetTypeTemplate`, bettypetemplate);

      return this.bettypestemplateService.update(bettypetemplate);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Destroy a bettypetemplate from db
   *
   * @param betTypeTemplate: DestroyBetTypeTemplateDto The BetTypeTemplate uid
   * @returns The destroyed BetTypeTemplate data
   */
  @Delete(`/:uid`)
  @ApiOperation({
    summary: 'Destroy a bet type template from db',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet type template universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The destroyed bet type template data',
    content: {
      'application/json': {
        examples: {
          'Destroyed bet type template response': {
            value: {
              uid: 'fedf2b28-ea2d-4fcb-bb9a-aa60ce0212c5',
              name: 'Template for Under/Over',
              text1: 'More than %s',
              textx: null,
              text2: 'Less than %s',
              type1: 'Pluss',
              typex: null,
              type2: 'Minus',
              time: 'Half time',
              active: true,
              created_at: '2025-06-03T20:51:38.746Z',
            },
          },
        },
      },
    },
  })
  async destroyBetTypeTemplate(@Param('uid') bettypetemplateUid: string) {
    try {
      console.log(`gateway destroyBetTypeTemplate`, bettypetemplateUid);

      const bettypetemplate: DestroyBetTypeTemplateDto = {
        uid: bettypetemplateUid,
      };

      return this.bettypestemplateService.destroy(bettypetemplate);
    } catch (error) {
      throw error;
    }
  }
}
