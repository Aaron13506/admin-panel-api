import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { EventsFilter } from './interfaces/eventsFilters';
import { SportsFilter } from './interfaces/sports';
import { FilterCountries } from './interfaces/eventsCountries';
import { FindOneSportById } from './interfaces/eventFindCountsBySport';
import { SqlService } from '@app/sql';
import { PostUpdateEventDto } from './dto/PostUpdateEventDto';
import helpers from 'apps/clients/src/utils/functions';
import { CreateEventDto } from './dto/createEventDto';
import { CreateOutcomeDto } from './dto/createOutcomeDto';
import { UpdateOutcomeDto } from './dto/updateOutcomeDto';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @Inject('BACKEND_SERVICE') private backendNats: ClientProxy,
    private readonly prisma: SqlService,
  ) {}

  async onModuleInit() {
    try {
      await this.backendNats.connect();
      this.logger.log('Successfully connected to NATS');
    } catch (error) {
      this.logger.error('Failed to connect to NATS:', error);
    }
  }

  /**
   * Take an events response from backend and process it
   * to add additional properties to each odd based on bet type templates.
   * This method is used to manipulate the response before returning it to the client.
   *
   * @param response The response from backend
   * @param bettypesConfig The config of client fot bettypes by sports
   * @param process the info to process: 'list', 'grouped', 'single'
   */
  async manipulateEventsResponse(
    response: any,
    bettypesConfig,
    process: string = 'list',
  ) {
    // Add into each odd an extra select object with additional text based on bet type templates
    // for the same odd type

    // Take the uniques outcomes names from response list events outcomes
    let uniqueOutcomeNames: string[] = [];
    if (process === 'grouped') {
      uniqueOutcomeNames = Array.from(
        new Set(
          response.list.flatMap((date: any) =>
            date.leagues.flatMap((league: any) =>
              league.events.flatMap((event: any) =>
                event.outcomes.map((outcome) => outcome?.name),
              ),
            ),
          ),
        ),
      );
    } else if (process === 'list') {
      uniqueOutcomeNames = Array.from(
        new Set(
          response.list.flatMap((event: any) =>
            event.outcomes.map((outcome) => outcome?.name),
          ),
        ),
      );
    } else {
      // Single => only one event
      uniqueOutcomeNames = Array.from(
        new Set(
          response.data.flatMap((event: any) =>
            event.outcomes.map((outcome) => outcome?.name),
          ),
        ),
      );
    }

    console.log(`uniqueOutcomeNames => `, uniqueOutcomeNames);

    const betTypes = await this.prisma.betType.findMany({
      where: {
        active: true,
        name: { in: uniqueOutcomeNames },
      },
      include: { betTypeTemplate: true },
    });

    const processEvent = (event, bettypesConfig) => {
      console.log(`Processing event: ${event.id}`);

      // Obtain the sportId
      const sportId = event.sport?.id || event.sport?._uid;
      const sportBettypes = bettypesConfig?.[sportId];

      if (Array.isArray(event.outcomes)) {
        // If there is config for this sport, order by bettypes array
        if (sportBettypes && Array.isArray(sportBettypes.betTypes)) {
          const orderedNames = sportBettypes.betTypes
            .slice() // Para no mutar el array original
            .sort((a, b) => a.order - b.order)
            .filter((bt) => bt.name !== 'Unknown bettype')
            .map((bt) => bt.name);

          console.log(`orderedNames => `, orderedNames);

          event.outcomes = [
            // Outcomes que están en la configuración, en el orden dado
            ...orderedNames
              .map((name) => event.outcomes.find((o) => o.name === name))
              .filter(Boolean),
            // Outcomes que no están en la configuración, al final
            ...event.outcomes.filter((o) => !orderedNames.includes(o.name)),
          ];
        }

        for (const outcome of event.outcomes) {
          // Take the betType by name
          const betType = betTypes.find(
            (bt) => bt.name === outcome.name && bt.betTypeTemplate,
          );

          if (
            betType &&
            betType.betTypeTemplate &&
            Array.isArray(outcome.odds)
          ) {
            if (Array.isArray(outcome.odds)) {
              for (const oddObj of outcome.odds) {
                for (const key of Object.keys(oddObj)) {
                  if (key === '_id' || key === 'id') {
                    continue;
                  }

                  // N is the key: "1", "2", "x", etc
                  let textN =
                    betType.betTypeTemplate[`text${key}`.toLocaleLowerCase()];

                  // %l - line
                  // %b - bet
                  // %h - equipo casa
                  // %v - equipo visita

                  // In textN can be like '%h %b (%l)'
                  // so we need to replace the %h, %v, %b, %l with the real values
                  if (textN) {
                    const homeName = event.home?.name || '';
                    const awayName = event.away?.name || '';
                    const bet = oddObj[key].bet || '';
                    const line = oddObj[key].line || '';
                    textN = textN
                      .replace('%h', homeName)
                      .replace('%v', awayName)
                      .replace('%b', bet)
                      .replace('%l', line);
                  }

                  const typeN =
                    betType.betTypeTemplate[`type${key}`.toLocaleLowerCase()];
                  const time = betType.betTypeTemplate[`time`];

                  if (textN || typeN || time) {
                    oddObj[key].select = {
                      text: textN,
                      type: typeN,
                      time: time,
                    };
                  }
                }
              }
            }
          } else {
            // By default, when no bet type template is found,
            // we will add the select object with the default values
            if (Array.isArray(outcome.odds)) {
              for (const oddObj of outcome.odds) {
                for (const key of Object.keys(oddObj)) {
                  if (key === '_id' || key === 'id') {
                    continue;
                  }

                  // N is the key: "1", "2", "x", etc
                  // const textN =
                  //   oddObj[key][`bet`] +
                  //   '' +
                  //   (oddObj[key][`line`] &&
                  //   oddObj[key][`bet`] !== oddObj[key][`line`]
                  //     ? ' (' + oddObj[key][`line`] + ')'
                  //     : ``);

                  oddObj[key].select = {
                    text: `ND - TEXT`,
                    type: `ND - TYPE`,
                    time: `ND - TIME`,
                  };
                }
              }
            }
          }
        }
      }
    };

    /**
     * For each event, outcome and odd, search the bet type by name,
     * and if has template related add the prop `select` .
     * Use the key (exmaple, "1", "2", "X") for search in template the textN, typeN.
     */
    if (process === 'list') {
      if (Array.isArray(response.list)) {
        for (const event of response.list) {
          processEvent(event, bettypesConfig);
        }
      }
    } else if (process === 'grouped') {
      // The events are grouped by dates and leagues
      if (Array.isArray(response.list)) {
        for (const date of response.list) {
          for (const league of date.leagues) {
            for (const event of league.events) {
              processEvent(event, bettypesConfig);
            }
          }
        }
      }
    } else {
      // Single => only one event
      for (const event of response.data) {
        processEvent(event, bettypesConfig);
      }
    }

    return response;
  }

  /**
   * Return the configuration for bettypes for the client
   * by session data
   *
   * @param client: object The data of client returned in session data
   */
  private async getClientBettypesConfig(client: object) {
    // Look for the client by session data
    const clientObj = await this.prisma.client.findUnique({
      where: { id: client['id'] },
    });

    // Take the config of client
    const config = await helpers.EnrichedConfig(
      this.prisma,
      clientObj,
      helpers.usedForActionsEnum.Events,
      this.backendNats,
    );

    return config?.bettypes;
  }

  /**
   * Obtain all events from backend filtered and paginated
   *
   * @params data: EventsFilter The filters for events
   * @params client: object The client information
   */
  async findAll(data: EventsFilter, client: object): Promise<any> {
    try {
      // Take the bettypes config for the client
      const bettypesConfig = await this.getClientBettypesConfig(client);

      // If outcomes params is not provided, we will take the bettypes client config and send it to backend
      if (!data.outcomes && bettypesConfig) {
        const filteredConfig = {};

        // Send only name and order of promoted bettypes
        for (const key in bettypesConfig) {
          filteredConfig[key] = {
            name: bettypesConfig[key].name,
            betTypes: bettypesConfig[key].betTypes
              .filter((bt) => bt.promoted)
              .map((bt) => {
                return {
                  name: bt.name,
                  order: bt.order,
                };
              }),
          };
        }

        data.clientConfig = JSON.stringify({
          bettypes: filteredConfig,
        });
      }

      this.logger.debug(`Requesting events from backend with params: `, data);
      const response = await firstValueFrom(
        this.backendNats.send('findAllEvent', data),
      );

      return await this.manipulateEventsResponse(response, bettypesConfig);
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  /**
   * Obtain all events from backend filtered and grouped by date and league
   *
   * @params data: EventsFilter The filters for events
   * @params client: object The client information
   */
  async findAllGrouped(data: EventsFilter, client: object): Promise<any> {
    try {
      // Take the bettypes config for the client
      const bettypesConfig = await this.getClientBettypesConfig(client);

      // If outcomes params is not provided, we will take the bettypes client config and send it to backend
      if (!data.outcomes && bettypesConfig) {
        const filteredConfig = {};

        // Send only name and order of promoted bettypes
        for (const key in bettypesConfig) {
          filteredConfig[key] = {
            name: bettypesConfig[key].name,
            betTypes: bettypesConfig[key].betTypes
              .filter((bt) => bt.promoted)
              .map((bt) => {
                return {
                  name: bt.name,
                  order: bt.order,
                };
              }),
          };
        }

        data.clientConfig = JSON.stringify({
          bettypes: filteredConfig,
        });
      }

      this.logger.debug(
        `Requesting grouped events from backend with params: `,
        data,
      );

      const response = await firstValueFrom(
        this.backendNats.send('findAllEventGrouped', data),
      );

      return await this.manipulateEventsResponse(
        response,
        bettypesConfig,
        'grouped',
      );
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  /**
   * Obtain the information of one event filter by its uid
   *
   * @param id
   * @params client: object The client information
   *
   * @returns The event data
   */
  async findOneById(id: string, client: object): Promise<any> {
    try {
      this.logger.debug(`Requesting one event from backend with id: `, id);

      const response = await firstValueFrom(
        this.backendNats.send('findEventById', { id }),
      );

      const bettypesConfig = await this.getClientBettypesConfig(client);

      return await this.manipulateEventsResponse(
        response,
        bettypesConfig,
        'single',
      );
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  async findEventsAllSports(params: SportsFilter) {
    try {
      this.logger.debug(`Requesting events from backend with params: `, params);

      const response = await firstValueFrom(
        this.backendNats.send('SportListAll', params),
      );

      const resp: {
        id?;
        name?;
      }[] = [];

      for (const i of response.list) {
        resp.push({
          id: i._id,
          name: i.name,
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
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  async findEventsAllCountries(params: FilterCountries) {
    try {
      this.logger.debug(`Requesting events from backend with params: `, params);

      const response = await firstValueFrom(
        this.backendNats.send('countriesWithEvents', params),
      );
      return response;
    } catch (error) {
      this.logger.error('Error getting events:', error);
      throw error;
    }
  }

  /**
   * Return a list of sports that have events with total events
   *  and events grouped by country and league wit total events too
   *
   * By default the events must be in the nsy status
   * and the start date must be between the provided dates
   * by default the dates are 3 minutes after now and 14 days after now() + 3 minutes
   *
   * @params params
   */
  async getGroupedEventsTotals(params: any) {
    try {
      this.logger.debug(
        `Requesting grouped events from backend with params: `,
        params,
      );

      const response = await firstValueFrom(
        this.backendNats.send('groupedEventsTotals', params),
      );

      return response;
    } catch (error) {
      this.logger.error('Error getting grouped events:', error);
      throw error;
    }
  }

  async getGroupedBySportId(params: FindOneSportById) {
    try {
      this.logger.debug(
        `Requesting grouped events from backend with params: `,
        params,
      );

      const response = await firstValueFrom(
        this.backendNats.send('groupedEventsBySport', params),
      );

      return response;
    } catch (error) {
      this.logger.error('Error getting grouped events:', error);
      throw error;
    }
  }

  async updateEvent(id: string, params: PostUpdateEventDto) {
    try {
      this.logger.debug(
        `Requesting update event from backend with params: `,
        params,
      );

      const updateEvent = {
        id: id,
        name: params.name,
        status: params.status,
        startDate: params.startDate,
        sport: params.sport,
        league: params.league,
        home: params.home,
        away: params.away,
        country: params.country,
        promoted: params.promoted,
        customFields: params.customFields,
      };

      const response = await firstValueFrom(
        this.backendNats.send('postUpdateEvent', updateEvent),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating event:', error);
      throw error;
    }
  }

  async eventCreateOne(body: CreateEventDto) {
    try {
      this.logger.debug(`Requesting create new event with params: `, body);

      const response = await firstValueFrom(
        this.backendNats.send('apiEventCreateOne', body),
      );

      return response;
    } catch (error) {
      this.logger.error('Error create new event:', error);
      throw error;
    }
  }

  async createOutcomeOne(body: CreateOutcomeDto) {
    try {
      this.logger.debug(`Requesting create new outcome with params: `, body);

      const response = await firstValueFrom(
        this.backendNats.send('postOutcomeCreate', body),
      );

      return response;
    } catch (error) {
      this.logger.error('Error create new outcome:', error);
      throw error;
    }
  }

  async updateOutcome(id: string, params: UpdateOutcomeDto) {
    try {
      this.logger.debug(
        `Requesting update event from backend with params: `,
        params,
      );

      console.log('id', id);
      const updateEvent = {
        _id: params.id,
        ...params,
      };

      delete updateEvent.id;

      console.log('update event ', updateEvent);

      const response = await firstValueFrom(
        this.backendNats.send('postUpdateOutcome', updateEvent),
      );

      return response;
    } catch (error) {
      this.logger.error('Error updating outcome:', error);
      throw error;
    }
  }
}
