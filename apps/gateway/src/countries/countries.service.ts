import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { EventsService } from 'apps/events/src/events.service';
import { CountriesFilter } from './interface/countries.interface';
import { firstValueFrom } from 'rxjs';
import { CreateCountryDto } from './dto/createCountryDto';
import { UpdateCountryDto } from './dto/updateCountryDto';

@Injectable()
export class CountriesService {
  private readonly logger = new Logger(EventsService.name);
  constructor(@Inject('BACKEND_SERVICE') private backendNats: ClientProxy) {}

  async findAllCountries(params: CountriesFilter) {
    try {
      this.logger.debug(`Requesting events from backend with params: `, params);

      const response = await firstValueFrom(
        this.backendNats.send('apiCountryFindAll', params),
      );

      const resp: {
        id?;
        name?;
        shortCode?;
        flag?;
        isDeleted?;
        translate?;
      }[] = [];

      for (const i of response.list) {
        resp.push({
          id: i._id,
          name: i.name,
          shortCode: i.shortCode,
          flag: i.flag,
          translate: i.translate,
          isDeleted: i.isDeleted,
        });
      }

      return {
        data: resp,
        meta: {
          total: response.meta.total,
          page: response.meta.page,
          pageSize: response.meta.pageSize,
          totalPages: response.meta.totalPages,
        },
      };
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  async createCountry(body: CreateCountryDto) {
    try {
      this.logger.debug(`Creating new country from backend`, body);

      const response = await firstValueFrom(
        this.backendNats.send('apiCountryCreateOne', body),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating country:', error);
      throw error;
    }
  }

  async updateCountry(id: string, data: UpdateCountryDto): Promise<any> {
    try {
      this.logger.debug(`Updating Country with id: ${id} `, data);

      const updatePayload = {
        _id: id,
        name: data.name,
        flag: data.flag,
        shortCode: data.shortCode,
        translate: data.translate,
        isDeleted: data.isDeleted,
      };

      const response = await firstValueFrom(
        this.backendNats.send('apiCountryUpdateOne', updatePayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating country:', error);
      throw error;
    }
  }
}
