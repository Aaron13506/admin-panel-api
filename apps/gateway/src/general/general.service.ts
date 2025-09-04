/**
 * Service GeneralService
 *
 * Implement the functionalities for manipulate general configurations
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import { SqlService } from '@app/sql';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { SaveGeneralParams } from './interfaces/save.params';
import { General } from '@prisma/client';
import {
  collectSportUids,
  validateAndMapSports,
} from 'apps/gateway/common/functions/sports.utils';
import { firstValueFrom } from 'rxjs';
import helpers from 'apps/clients/src/utils/functions';

@Injectable()
export class GeneralService {
  private readonly logger = new Logger(GeneralService.name);

  constructor(
    @Inject('BACKEND_SERVICE') private backendNats: ClientProxy,
    private readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  /**
   * Obtain a list of all general settings
   * @param filters
   * @returns
   */
  async getGeneralList(filters) {
    try {
      const { page, take, ...params } = filters;
      console.log(params);

      const where = {};

      const [total, generals] = await Promise.all([
        this.prisma.general.count({ where }),
        this.prisma.general.findMany({
          where,
          select: {
            uid: true,
            config: true,
            settings: true,
            description: true,
            created_at: true,
          },
          skip: (page - 1) * take,
          take: take,
          orderBy: { created_at: 'desc' },
        }),
      ]);

      // I want modify the configs related with combinations, bettypes and sports to add sport name
      const getGeneralFor = (config: string) => {
        return generals.find((g) => g.config == config);
      };

      // Get all unique sport UIDs
      const sportUids = Array.from(
        collectSportUids({
          combinations: getGeneralFor('combinations')?.settings,
          bettypesUids: getGeneralFor('bettypes')?.settings,
          sportsUids: getGeneralFor('sports')?.settings,
        }),
      );

      // If we have sports to validate, get their info from backend
      let sportsMap = new Map();
      if (sportUids.length > 0) {
        const sportsResponse = await firstValueFrom(
          this.backendNats.send('SportListAll', {
            uid: sportUids,
          }),
        );

        // Create a map for easy lookup
        sportsMap = new Map(
          sportsResponse.list.map((sport) => [sport._id, sport]),
        );
      }

      const modifyOutputsFor = ['combinations', 'bettypes', 'sports'];
      const enrichedGenerals = generals.map((general) => {
        if (!modifyOutputsFor.includes(general.config) || !general.settings)
          return general;

        if (general.config === 'sports') {
          return {
            ...general,
            settings: helpers.EnrichSportsInfo(sportsMap, general.settings),
          };
        }

        if (general.config === 'combinations') {
          return {
            ...general,
            settings: helpers.EnrichCombinationsInfo(
              sportsMap,
              general.settings,
            ),
          };
        }

        if (general.config === 'bettypes') {
          return {
            ...general,
            settings: helpers.EnrichBettypesInfo(
              sportsMap,
              general.settings,
              this.prisma,
            ),
          };
        }

        return general;
      });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'list general',
        details: 'general',
        observations: 'List of general configuration',
        model_type: 'General',
        model_id: -1,
      });

      return {
        statusCode: 200,
        message: 'ok',
        list: enrichedGenerals,
        meta: {
          total,
          page,
          pageSize: take,
          totalPages: Math.ceil(total / take),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Save general setting configuration
   */
  async saveGeneral(body: SaveGeneralParams): Promise<General> {
    // Check if config is not already saved
    let config = await this.prisma.general.findFirst({
      where: {
        config: body.config,
      },
    });

    const generalData = {
      config: body.config,
      settings: body.settings,
      description: body.description,
    };

    // Check if configuration is combinations, bettypes or sports
    // for validate the sports related data
    const validateIf = ['combinations', 'bettypes', 'sports'];
    if (validateIf.includes(body.config)) {
      switch (body.config) {
        case 'combinations':
          // Use the functions to validate sports
          const { validCombinations, ...rest } = await validateAndMapSports(
            this.backendNats,
            {
              combinations: body.settings,
              bettypesUids: {},
              sportsUids: [],
            },
            this.logger,
          );

          generalData.settings = validCombinations;
          console.log(rest);
          break;
        case 'bettypes':
          // Use the functions to validate sports
          const { validBettypes, ...rest2 } = await validateAndMapSports(
            this.backendNats,
            {
              combinations: {},
              bettypesUids: body.settings,
              sportsUids: [],
            },
            this.logger,
          );

          generalData.settings = validBettypes;
          console.log(rest2);
          break;
        case 'sports':
          // Use the functions to validate sports
          const { validSportsUids, ...rest3 } = await validateAndMapSports(
            this.backendNats,
            {
              combinations: {},
              bettypesUids: {},
              sportsUids: body.settings,
            },
            this.logger,
          );

          generalData.settings = validSportsUids;
          console.log(rest3);
          break;
        default:
          break;
      }
    }

    // If not exist, create it
    if (!config) {
      config = await this.prisma.general.create({
        data: generalData,
      });
    } else {
      // If exist, update it
      config = await this.prisma.general.update({
        where: { id: config.id },
        data: {
          settings: generalData.settings,
          description: generalData.description,
        },
      });
    }

    return config;
  }

  /**
   * Obtain required information for ticket users bets
   */
  async getRequiredTicketUsers() {
    try {
      const where = {
        config: 'ticket-users-info',
      };

      const general = await this.prisma.general.findFirst({
        where,
        select: {
          id: true,
          settings: true,
          description: true,
        },
      });
      let required = false;

      if (general) {
        // Check if at least one option is required
        const info =
          typeof general?.settings === 'string'
            ? JSON.parse(general?.settings)
            : general?.settings;

        if (Array.isArray(info)) {
          required = info.some((i) => i['required'] === true);
        }
      } else {
        return {};
      }

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'get general for ticket-users-info',
        details: 'general',
        observations: 'get general for ticket-users-info',
        model_type: 'General',
        model_id: general?.id,
      });

      const { id, ...rest } = general ?? {};
      console.log(id);

      return {
        // If any field is required send a warning message
        ...(!required && {
          warning:
            `There is not a field required for ticket users when make a bet. This should be a problem later!`.toUpperCase(),
        }),
        ...rest,
      };
    } catch (error) {
      throw error;
    }
  }
}
