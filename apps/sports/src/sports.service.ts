import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { SportsFilter } from 'apps/events/src/interfaces/sports';
import { firstValueFrom } from 'rxjs';
import { CreateSportDto } from './dto/createSport.dto';
import { UpdateSportByIdDto } from './dto/updateSport.dto';
import {
  CreateSportConfigByClientDto,
  orderSportConfigDto,
  putPromotedSportConfigDto,
} from './dto/createSportConfigByClient';

@Injectable()
export class SportsService {
  private readonly logger = new Logger(SportsService.name);
  constructor(@Inject('SPORT_SERVICE') private backendNats: ClientProxy) {}
  async findAllSports(params: SportsFilter) {
    try {
      this.logger.debug(`Requesting events from backend with params: `, params);

      const response = await firstValueFrom(
        this.backendNats.send('SportListAll', params),
      );

      const resp: {
        id?;
        name?;
        flag?;
        isOnline?;
        translate?;
        isDeleted?;
      }[] = [];

      for (const i of response.list) {
        resp.push({
          id: i._id,
          name: i.name,
          flag: i.flag,
          isOnline: i.isOnline,
          translate: i.translate,
          isDeleted: i.isDeleted,
        });
      }

      return {
        data: resp,
        total: response.meta.total,
        currentPage: response.meta.page,
        pageSize: response.meta.pageSize,
        totalPages: response.meta.totalPages,
      };
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  async createSport(body: CreateSportDto) {
    try {
      this.logger.debug(`Creating new sport from backend`, body);

      const response = await firstValueFrom(
        this.backendNats.send('apiSportCreateOne', body),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating sport:', error);
      throw error;
    }
  }

  async updateSportById(id: string, data: UpdateSportByIdDto): Promise<any> {
    try {
      this.logger.debug(`Updating Sport with id: ${id} `, id);

      const updatePayload = {
        _id: id,
        name: data.name,
        cursor: data.cursor,
        flag: data.flag,
        isOnline: data.isOnline,
        translate: data.translate,
        isDeleted: data.isDeleted,
      };

      const response = await firstValueFrom(
        this.backendNats.send('SportUpdatebyId', updatePayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating Sport:', error);
      throw error;
    }
  }

  async deleteSport(id: string) {
    try {
      this.logger.debug(`Delete a sport from backend with id:`, id);

      const response = await firstValueFrom(
        this.backendNats.send('SportDeleteOne', id),
      );

      return response;
    } catch (error) {
      this.logger.error('Error on delete sport:', error);
      throw error;
    }
  }

  //------------Sport Config BY Client Services ------------------------

  async createSportConfigByClient(
    data: CreateSportConfigByClientDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Create new Sport Config for client id: ${idClient} `,
        data,
      );

      const createPayload = {
        clientId: idClient,
        sports: data.sportsIds,
        sportsPromoted: data.promotedSports,
      };

      const response = await firstValueFrom(
        this.backendNats.send('SPORT_CREATE_CONFIG_BY_CLIENT', createPayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating Sport Configs:', error);
      throw error;
    }
  }

  async findOneSportConfigByClient(idClient: string) {
    try {
      this.logger.debug(`find a sport Config by client id: ${idClient} `);

      const response = await firstValueFrom(
        this.backendNats.send('SPORT_FINDONE_CONFIG_BY_CLIENT', idClient),
      );

      return response;
    } catch (error) {
      this.logger.error('Error finding sport Config:', error);
      throw error;
    }
  }

  async putPromotedSportConfigByClient(
    data: putPromotedSportConfigDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Create new Sport Config for client id: ${idClient} `,
        data,
      );

      const createPayload = {
        clientId: idClient,
        sportsPromoted: data.sportsIds,
      };

      const response = await firstValueFrom(
        this.backendNats.send('SPORT_PUT_PROMOTED_BY_CLIENT', createPayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating Sport Configs:', error);
      throw error;
    }
  }

  async orderSportConfigByClient(data: orderSportConfigDto, idClient: string) {
    try {
      this.logger.debug(
        `Create new Sport Config for client id: ${idClient} `,
        data,
      );

      const createPayload = {
        clientId: idClient,
        newOrder: data.newOrder,
      };

      const response = await firstValueFrom(
        this.backendNats.send('SPORT_PROMOTED_ORDER_BY_CLIENT', createPayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating Sport Configs:', error);
      throw error;
    }
  }

  async removePromotedSportByClient(
    data: putPromotedSportConfigDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Remove Prometed Sports for client id: ${idClient} `,
        data,
      );

      const removePayload = {
        clientId: idClient,
        sports: data.sportsIds,
      };

      const response = await firstValueFrom(
        this.backendNats.send(
          'SPORT_REMOVEONE_PROMOTED_BY_CLIENT',
          removePayload,
        ),
      );

      return response;
    } catch (error) {
      this.logger.error('Error removing promoted sports by client:', error);
      throw error;
    }
  }

  async deleteSportConfigByClient(idClient: string) {
    try {
      this.logger.debug(`delete a sport Config for client id: ${idClient} `);

      const response = await firstValueFrom(
        this.backendNats.send('SPORT_DELETE_CONFIG_BY_CLIENT', idClient),
      );

      return response;
    } catch (error) {
      this.logger.error('Error deleting sport config:', error);
      throw error;
    }
  }
}
