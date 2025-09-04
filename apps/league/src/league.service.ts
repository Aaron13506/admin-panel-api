import {
  Body,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  Param,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { LeagueFilter } from './interfaces/leagueDto';
import { firstValueFrom } from 'rxjs';
import { CreateLeagueDto } from './dto/createLeagueDto';
import { UpdateLeagueDto } from './dto/updateLeagueDto';
import {
  CreateLeaguesGroupDto,
  putPromotedLeaguesByClientDto,
  updateLeaguesGroupDto,
} from './dto/createConfigLeagueByClient';
import { Client } from '@prisma/client';
import { SqlService } from '@app/sql';

@Injectable()
export class LeagueService {
  private readonly logger = new Logger(LeagueService.name);

  constructor(
    @Inject('BACKEND_SERVICE') private backendNats: ClientProxy,
    readonly prisma: SqlService,
  ) {}
  async findAllLeagues(params: LeagueFilter) {
    try {
      this.logger.debug(
        `Requesting leagues from backend with params: `,
        params,
      );

      const response = await firstValueFrom(
        this.backendNats.send('apiLeagueFindAll', params),
      );

      const resp: {
        id?;
        name?;
        main?;
        ref?;
        isDeleted?;
        country?;
        sport?;
        translate?;
      }[] = [];

      for (const i of response.list) {
        resp.push({
          id: i._id,
          name: i.name,
          sport: i.sport,
          country: i.country,
          translate: i.translate,
          main: i.main,
          isDeleted: i.isDeleted,
        });
      }

      return {
        data: resp,
        meta: response.meta,
      };
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  async createLeague(body: CreateLeagueDto) {
    try {
      this.logger.debug(`Creating new league from backend`, body);

      const response = await firstValueFrom(
        this.backendNats.send('apiLeagueCreateOne', body),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating league:', error);
      throw error;
    }
  }

  async updateLeague(id: string, data: UpdateLeagueDto): Promise<any> {
    try {
      this.logger.debug(`Updating League with id: ${id} `, data);

      const updatePayload = {
        _id: id,
        name: data.name,
        sport: data.sport,
        country: data.country,
        translate: data.translate,
        isDeleted: data.isDeleted,
      };

      const response = await firstValueFrom(
        this.backendNats.send('apiLeagueUpdateOneById', updatePayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating league:', error);
      throw error;
    }
  }

  //Leagues Config By Client

  async createLeagueConfigByClient(
    @Body() data: CreateLeaguesGroupDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Create new League Grup for client id: ${idClient} `,
        data,
      );

      const createPayload = {
        clientId: idClient,
        name: data.name,
        coverImage: data.coverImage,
        leagues: data.leagueIds,
      };

      const response = await firstValueFrom(
        this.backendNats.send('LEAGUE_CREATE_CONFIG_BY_CLIENT', createPayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error creating league group:', error);
      throw error;
    }
  }

  async updateLeagueConfigByClient(
    @Body() data: updateLeaguesGroupDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Update a League Grup for client id: ${idClient} `,
        data,
      );

      const updatePayload = {
        clientId: idClient,
        name: data.name,
        newName: data.newName,
        coverImage: data.coverImage,
        leagues: data.leagueIds,
        options: data.option,
      };

      const response = await firstValueFrom(
        this.backendNats.send('LEAGUE_UPDATE_CONFIG_BY_CLIENT', updatePayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating league group:', error);
      throw error;
    }
  }

  async findOneLeagueConfigByClient(idClient: string) {
    let processedGroups;
    let processedPromoted;

    const client = await this.prisma.client.findFirst({
      where: { uid: idClient },
      include: { profile: true },
    });

    const clientProfile = await this.prisma.clientProfile.findUnique({
      where: { client_id: client.id },
      include: { leagueGroup: true },
    });

    if (!clientProfile) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'This client has no profile',
        data: null,
      };
    }
    const groups = clientProfile.leagueGroup || [];
    const promoted = clientProfile.leaguesPromoted || [];

    // Extraer IDs y combinar
    const groupLeagues = groups.flatMap((group) => group.leagues || []);
    const leagues = [...groupLeagues, ...promoted];

    const combined = [...new Set(leagues)];

    try {
      this.logger.debug(`find a League Config by client id: ${idClient} `);

      const response = await firstValueFrom(
        this.backendNats.send('LEAGUE_FINDONE_CONFIG_BY_CLIENT', combined),
      );

      if (clientProfile.leagueGroup.length > 0) {
        processedGroups = clientProfile.leagueGroup.map((group) => ({
          ...group,
          leagues: group.leagues.map((leagueId) => {
            const leagueInfo = response.find(
              (league) => league._id === leagueId,
            );
            return leagueInfo;
          }),
        }));
      } else {
        processedGroups = [];
      }

      if (clientProfile.leaguesPromoted.length > 0) {
        processedPromoted = clientProfile.leaguesPromoted.map((leagueId) => {
          const leagueInfo = response.find((league) => league._id === leagueId);

          return leagueInfo;
        });
      } else {
        processedPromoted = [];
      }

      const { leagueGroup: _, leaguesPromoted: __ } = clientProfile;

      const resp = {
        leagueGroups: processedGroups,

        leaguesPromoted: processedPromoted,
      };

      return {
        statusCode: HttpStatus.OK,
        message: 'Client Response',
        data: resp,
      };
    } catch (error) {
      this.logger.error('Error finding league group:', error);
      throw error;
    }
  }

  async deleteLeagueConfigByClient(idClient: string) {
    try {
      this.logger.debug(`delete a League Config for client id: ${idClient} `);

      const response = await firstValueFrom(
        this.backendNats.send('LEAGUE_DELETE_CONFIG_BY_CLIENT', idClient),
      );

      return response;
    } catch (error) {
      this.logger.error('Error deleting league group:', error);
      throw error;
    }
  }

  async putLeaguesPromotedByClient(
    data: putPromotedLeaguesByClientDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Update Prometed Leagues for client id: ${idClient} `,
        data,
      );

      const putPayload = {
        clientId: idClient,
        leagues: data.leagueIds,
      };

      const response = await firstValueFrom(
        this.backendNats.send('LEAGUE_PUT_PROMOTED_BY_CLIENT', putPayload),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating promoted leagues by client:', error);
      throw error;
    }
  }

  async removeOneLeaguePromotedByClient(
    data: putPromotedLeaguesByClientDto,
    idClient: string,
  ) {
    try {
      this.logger.debug(
        `Remove Prometed Leagues for client id: ${idClient} `,
        data,
      );

      const removePayload = {
        clientId: idClient,
        leagues: data.leagueIds,
      };

      const response = await firstValueFrom(
        this.backendNats.send(
          'LEAGUE_REMOVEONE_PROMOTED_BY_CLIENT',
          removePayload,
        ),
      );

      return response;
    } catch (error) {
      this.logger.error('Error removing promoted leagues by client:', error);
      throw error;
    }
  }

  //Leagues config prisma Prove
  async createGroupOfLeaguesForClient(
    body: CreateLeaguesGroupDto,
    clientUid: string,
  ) {
    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: { profile: true },
    });

    const findClientGroup = await this.prisma.leagueGroupByClient.findMany({
      where: { clientProfileId: client.profile.id },
    });

    if (findClientGroup.length === 0) {
      const group = await this.prisma.leagueGroupByClient.create({
        data: {
          name: body.name,
          coverImage: body.coverImage,
          position: body.position,
          leagues: body.leagueIds,
          clientProfileId: client.profile.id,
        },
      });
      return {
        statusCode: HttpStatus.OK,
        message: 'New group of leagues added to existing configuration',
        data: group,
      };
    }

    const availableGroup = findClientGroup
      .map((items) => items.name)
      .findIndex((group) => group.toLowerCase() === body.name.toLowerCase());

    if (availableGroup === -1) {
      const group = await this.prisma.leagueGroupByClient.create({
        data: {
          name: body.name,
          coverImage: body.coverImage,
          position: body.position,
          leagues: body.leagueIds,
          clientProfileId: client.profile.id,
        },
      });
      return {
        statusCode: HttpStatus.OK,
        message: 'New group of leagues added to existing configuration',
        data: group,
      };
    }
    const existingLeaguesIds = findClientGroup[availableGroup].leagues.map(
      (items) => items,
    );

    const newLeagues = body.leagueIds
      .map((items) => items)
      .filter((leagueId) => !existingLeaguesIds.includes(leagueId.toString()));

    if (newLeagues.length === 0) {
      return {
        statusCode: HttpStatus.CONFLICT,
        message: 'All leagues already exist in this group.',
        data: findClientGroup,
      };
    }
    findClientGroup[availableGroup].leagues = [
      ...existingLeaguesIds,
      ...newLeagues,
    ];

    const update = await this.prisma.leagueGroupByClient.update({
      where: {
        id: findClientGroup[availableGroup].id,
      },
      data: {
        leagues: {
          set: [...existingLeaguesIds, ...newLeagues],
        },
      },
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'New leagues added to the existing group',
      data: update,
    };
  }

  async updateConfigLeagueForClient(
    body: updateLeaguesGroupDto,
    clientUid: string,
  ) {
    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: { profile: true },
    });

    const findClientGroup = await this.prisma.leagueGroupByClient.findMany({
      where: { clientProfileId: client.profile.id },
    });

    if (!findClientGroup) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Not Found',
        data: null,
      };
    }

    const availableGroup = findClientGroup
      .map((items) => items.name)
      .findIndex((group) => group.toLowerCase() === body.name.toLowerCase());

    if (availableGroup != -1 && body.option === 'modify') {
      const targetGroup = findClientGroup[availableGroup];

      if (body.newName) {
        targetGroup.name = body.newName;
      } else {
        targetGroup.name = targetGroup.name;
      }

      if (body.coverImage !== undefined) {
        targetGroup.coverImage = body.coverImage;
      } else {
        targetGroup.coverImage = targetGroup.coverImage;
      }

      const update = await this.prisma.leagueGroupByClient.update({
        where: {
          id: findClientGroup[availableGroup].id,
        },
        data: {
          name: targetGroup.name,
          coverImage: targetGroup.coverImage,
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'League group modified correctly',
        data: update,
      };
    }

    if (availableGroup != -1 && body.option === 'position') {
      const targetGroup = findClientGroup[availableGroup];

      const update = await this.prisma.leagueGroupByClient.update({
        where: {
          id: targetGroup.id,
        },
        data: {
          position: body.position,
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'League group position modified correctly',
        data: update,
      };
    }
    if (availableGroup != -1 && body.option === 'deleteGroup') {
      const groupToDelete = findClientGroup[availableGroup];

      await this.prisma.leagueGroupByClient.delete({
        where: {
          id: groupToDelete.id,
        },
      });

      findClientGroup.splice(availableGroup, 1);

      return {
        statusCode: HttpStatus.OK,
        message: 'League group deleted successfully',
        data: findClientGroup,
      };
    }

    if (
      availableGroup !== -1 &&
      body.leagueIds &&
      body.option === 'removeLeague'
    ) {
      const targetGroup = findClientGroup[availableGroup];

      const leaguesToRemoveSet = new Set(body.leagueIds);

      targetGroup.leagues = targetGroup.leagues.filter((item: any) => {
        const leagueId = typeof item === 'string' ? item : item._id.toString();
        return !leaguesToRemoveSet.has(leagueId);
      });

      const update = await this.prisma.leagueGroupByClient.update({
        where: {
          id: findClientGroup[availableGroup].id,
        },
        data: {
          leagues: targetGroup.leagues,
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'League remove from group successfully',
        data: update,
      };
    }
  }

  async findLeaguesGroupsForClient(clientUid: string) {
    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: { profile: true },
    });

    const findClientGroups = await this.prisma.leagueGroupByClient.findMany({
      where: { clientProfileId: client.profile.id },
    });

    if (!findClientGroups) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'This customer has no league groups.',
        data: null,
      };
    }
    return {
      statusCode: HttpStatus.OK,
      message: `league groups for the client ${client.name}`,
      data: findClientGroups,
    };
  }

  async leaguesPromotedForClient(
    clientUid: string,
    body: putPromotedLeaguesByClientDto,
  ) {
    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: { profile: true },
    });

    const clientProfile = await this.prisma.clientProfile.findUnique({
      where: { client_id: client.id },
    });

    if (!clientProfile) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'This customer has no profile.',
        data: null,
      };
    }

    if (
      body.leagueIds &&
      clientProfile.leaguesPromoted != null &&
      clientProfile.leaguesPromoted.length === 0
    ) {
      body.leagueIds.slice(0, 3).map((items) => items);
      clientProfile.leaguesPromoted = body.leagueIds
        .slice(0, 3)
        .map((items) => items);

      const update = await this.prisma.clientProfile.update({
        where: {
          client_id: client.id,
        },
        data: {
          leaguesPromoted: clientProfile.leaguesPromoted,
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'Promoted leagues successfully saved',
        data: update,
      };
    }

    if (
      body.leagueIds &&
      clientProfile.leaguesPromoted != null &&
      clientProfile.leaguesPromoted != undefined
    ) {
      const ids = body.leagueIds.map((items) => items);

      const existingPromotedLeagues = clientProfile.leaguesPromoted.map(
        (items) => items,
      );

      const mergeUniquePromotedIds = new Set<string>();

      existingPromotedLeagues.forEach((id) => mergeUniquePromotedIds.add(id));

      ids.forEach((id) => mergeUniquePromotedIds.add(id));

      let updatePromotedLeagues = Array.from(mergeUniquePromotedIds);

      if (
        ids.length === 3 &&
        updatePromotedLeagues.length >= 3 &&
        !ids.every((id) => existingPromotedLeagues.includes(id))
      ) {
        let finalPromoted = [];

        const addToFinalSet = new Set<string>();

        for (const newId of ids) {
          if (!addToFinalSet.has(newId)) {
            finalPromoted.push(newId);
            addToFinalSet.add(newId);
          }
        }

        for (const existingId of existingPromotedLeagues) {
          if (finalPromoted.length < 3 && !addToFinalSet.has(existingId)) {
            finalPromoted.push(existingId);
            addToFinalSet.add(existingId);
          } else if (finalPromoted.length >= 3) {
            break;
          }
        }

        updatePromotedLeagues = finalPromoted;
      } else {
        if (updatePromotedLeagues.length > 3) {
          updatePromotedLeagues = updatePromotedLeagues.slice(
            updatePromotedLeagues.length - 3,
          );
        }
      }

      let currentPromotedLeagues: string[] = [...existingPromotedLeagues];
      const currentPromotedSet = new Set(existingPromotedLeagues);

      for (const newLeagueId of ids) {
        if (currentPromotedSet.has(newLeagueId)) {
          continue;
        }

        if (currentPromotedLeagues.length < 3) {
          currentPromotedLeagues.push(newLeagueId);
          currentPromotedSet.add(newLeagueId);
        } else {
          const removedLeagueId = currentPromotedLeagues.pop();
          currentPromotedSet.delete(removedLeagueId);
          currentPromotedLeagues.unshift(newLeagueId);
          currentPromotedSet.add(newLeagueId);
        }
      }

      clientProfile.leaguesPromoted = currentPromotedLeagues;

      const update = await this.prisma.clientProfile.update({
        where: {
          client_id: client.id,
        },
        data: {
          leaguesPromoted: clientProfile.leaguesPromoted,
        },
      });

      return {
        statusCode: HttpStatus.OK,
        message: 'Promoted leagues successfully saved',
        data: update,
      };
    }
  }

  async removeFromPromotedLeaguesByClient(
    body: putPromotedLeaguesByClientDto,
    clientUid: string,
  ) {
    const client = await this.prisma.client.findFirst({
      where: { uid: clientUid },
      include: { profile: true },
    });

    const clientProfile = await this.prisma.clientProfile.findUnique({
      where: { client_id: client.id },
    });

    if (!clientProfile) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'This customer has no profile.',
        data: null,
      };
    }

    const idsToRemoveSet = new Set(body.leagueIds);

    clientProfile.leaguesPromoted = clientProfile.leaguesPromoted.filter(
      (promotedLeague: any) => {
        const leagueId =
          typeof promotedLeague === 'string'
            ? promotedLeague
            : String(promotedLeague._id);

        return !idsToRemoveSet.has(leagueId);
      },
    );

    const update = await this.prisma.clientProfile.update({
      where: {
        client_id: client.id,
      },
      data: {
        leaguesPromoted: clientProfile.leaguesPromoted,
      },
    });

    return {
      statusCode: HttpStatus.OK,
      message: 'Remove league form promoted',
      data: update,
    };
  }
}
