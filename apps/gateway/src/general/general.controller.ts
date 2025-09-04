/**
 * Controller GeneralController
 *
 * Manage the logic for general configuration settings
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PaginatedResult } from 'apps/gateway/common/interfaces/paginate';
import { GeneralService } from './general.service';
import { SaveGeneralParams } from './interfaces/save.params';

@ApiTags('General Configuration')
@Controller(`v1/general`)
export class GeneralController {
  constructor(private readonly generalService: GeneralService) {}

  /**
   * Obtain a list of general configuration
   */
  @Get()
  @ApiOperation({
    summary: 'Obtain a list of general configuration',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'The page number to list',
  })
  @ApiQuery({
    name: 'take',
    required: false,
    description: 'The number of items to display per page',
  })
  getGenerals(
    @Query('page') page: number = 1,
    @Query('take') take: number = 10,
  ): Promise<PaginatedResult<any>> {
    try {
      const filters = {
        page: parseInt(page as any),
        take: parseInt(take as any),
      };

      return this.generalService.getGeneralList(filters);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Save general configuration
   */
  @Post()
  @ApiOperation({
    summary: 'Save general configuration',
  })
  @ApiBody({
    type: Object,
    description: 'The general configuration to save',
    examples: {
      'Example data for general combinations configuration': {
        value: {
          // General configuration for combinations
          config: 'combinations',
          settings: {
            sportUid1: ['Under/Over', '1X2'],
            sportUid2: ['Asian handicap', '12'],
          },
          description: 'Combinations of bettypes by sports into a combo bet',
        },
      },
      'Example data for general sports configuration': {
        value: {
          // General configuration for sports
          config: 'sports',
          settings: [
            {
              uid: 'p424bnde35aejupw065p4sjb',
              order: 1,
              active: true,
            },
            {
              uid: 'vcfipwlritsqz5ror10my9mn',
              order: 2,
              active: true,
            },
            {
              uid: 'scxop6zjedt9pe2eib9hho29',
              order: 3,
              active: true,
            },
          ],
          description: 'Sports list and order to show in frontend to all users',
        },
      },
      'Example data for general bettypes configuration': {
        value: {
          // General configuration for bettypes by sports
          config: 'bettypes',
          settings: {
            'sport-uid-1': [
              {
                uid: 'da14b4e9-f3e8-40f1-840b-197f2bdeecc6',
                order: 1,
                active: true,
                promoted: true,
              },
              {
                uid: '6862e9e2-faba-44be-b35a-d3c92105a162',
                order: 2,
                active: false,
                promoted: true,
              },
              {
                uid: '4cfb985c-bf57-4422-b40b-a407c109c5f9',
                order: 3,
                active: true,
                promoted: true,
              },
            ],
            'sport-uid-2': [
              {
                uid: 'da14b4e9-40f1-f3e8-197f-840b2bdeecc6',
                order: 1,
                active: true,
                promoted: true,
              },
            ],
          },
          description: 'Bet types order by sport to show in an event',
        },
      },
      'Example data for general ticket users required information for make a bet':
        {
          value: {
            // General configuration for info for non session users to bet
            config: 'ticket-users-info',
            settings: [
              {
                info: 'ci',
                description: 'DNI or Identity card number',
                required: true,
              },
              {
                info: 'name',
                description: 'Name or lastnames',
                required: true,
              },
              {
                info: 'phone',
                description: 'Phone number',
                required: false,
              },
            ],
            description: 'Required information of ticket users to make a bet',
          },
        },
    },
  })
  saveGenerals(@Body() body: SaveGeneralParams): Promise<any> {
    try {
      console.log(`Saving general with data : `, body);

      return this.generalService.saveGeneral(body);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get required information for ticket users bets
   */
  @Get(`tickets/users/required`)
  @ApiOperation({
    summary: 'Obtain required information for ticket users bets',
  })
  getRequiredTicketUsers(): Promise<any> {
    try {
      return this.generalService.getRequiredTicketUsers();
    } catch (error) {
      throw error;
    }
  }
}
