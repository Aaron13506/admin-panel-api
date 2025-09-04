import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { FindAllTeamDto } from './dto/team-findAll';
import { CreateTeamDto } from './dto/team-create.dto';
import { UpdateTeamDto } from './dto/team-update.dto';

@Injectable()
export class TeamService {
  private readonly logger = new Logger();
  constructor(@Inject('BACKEND_SERVICE') private backendNats: ClientProxy) {}

  async findAll(data: FindAllTeamDto): Promise<any> {
    try {
      this.logger.debug(
        `Requesting providers from backend with params: `,
        data,
      );

      const response = await firstValueFrom(
        this.backendNats.send('apiFindAllTeam', data),
      );

      const resp: {
        id?;
        name?;
        country: {
          id?;
          name?;
        };
        sports: {
          id?;
          name?;
        };
        league: {
          id?;
          name?;
        };
        isDeleted?;
        translate?;
      }[] = [];

      for (const i of response.list) {
        resp.push({
          id: i._id,
          name: i.name,
          country: {
            id: i.country._id,
            name: i.country.name,
          },
          sports: {
            id: i.sport._id,
            name: i.sport.name,
          },
          league: {
            id: i.league._id,
            name: i.league.name,
          },
          translate: i.translate,
          isDeleted: i.isDeleted,
        });
      }

      return {
        statusCode: response.statusCode,
        message: response.message,
        data: resp,
        total: response.meta.total,
        currentPage: response.meta.page,
        pageSize: response.meta.pageSize,
        totalPages: response.meta.totalPages,
      };
    } catch (error) {
      this.logger.error('Error getting providers:', error);
      throw error;
    }
  }

  async createTeam(body: CreateTeamDto) {
    try {
      this.logger.debug(`Creating new team from backend`, body);

      const response = await firstValueFrom(
        this.backendNats.send('createTeam', body),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating team:', error);
      throw error;
    }
  }

  async updateTeam(id: string, data: UpdateTeamDto): Promise<any> {
    try {
      this.logger.debug(`Updating Team with id: ${id} `, data);

      const updatePayload = {
        _id: id,
        name: data.name,
        sports: data.sports,
        country: data.country,
        league: data.league,
        translate: data.translate,
        isDeleted: data.isDeleted,
      };

      const response = await firstValueFrom(
        this.backendNats.send('updateOneTeam', updatePayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating team:', error);
      throw error;
    }
  }
}
