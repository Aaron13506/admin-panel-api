import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { FindAllProviderDto } from './dto/provider-find-all';
import { CreateProviderDto } from './dto/provider-create.dto';
import { UpdateProviderDto } from './dto/provider-update.dto';

@Injectable()
export class ProviderService {
  private readonly logger = new Logger();
  constructor(@Inject('BACKEND_SERVICE') private backendNats: ClientProxy) {}

  async findAll(data: FindAllProviderDto): Promise<any> {
    try {
      this.logger.debug(
        `Requesting providers from backend with params: `,
        data,
      );

      const response = await firstValueFrom(
        this.backendNats.send('findAllProvider', data),
      );

      return response;
    } catch (error) {
      this.logger.error('Error getting providers:', error);
      throw error;
    }
  }

  async create(createProviderDto: CreateProviderDto): Promise<any> {
    try {
      this.logger.debug(
        `Creating new provider from backend`,
        createProviderDto,
      );

      const response = await firstValueFrom(
        this.backendNats.send('createProvider', createProviderDto),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating provider:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      this.logger.debug(`Requesting one provider from backend with id:`, id);

      const response = await firstValueFrom(
        this.backendNats.send('findOneProvider', id),
      );

      return response;
    } catch (error) {
      this.logger.error('Error getting provider:', error);
      throw error;
    }
  }

  async update(id: string, data: UpdateProviderDto): Promise<any> {
    try {
      this.logger.debug(`Updating Provider with id: ${id} `, data);

      const updatePayload = {
        _id: id,
        name: data.name,
        cursor: data.cursor,
        url: data.url,
        config: data.config,
        isActive: data.isActive,
        upcomingInterval: data.upcomingInterval,
        inPlayInterval: data.inPlayInterval,
        teamInterval: data.teamInterval,
        leagueInterval: data.leagueInterval,
      };

      const response = await firstValueFrom(
        this.backendNats.send('updateProvider', updatePayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating provider:', error);
      throw error;
    }
  }
}
