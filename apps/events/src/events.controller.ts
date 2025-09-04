import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { EventsService } from './events.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { EventsFilter } from './interfaces/eventsFilters';
import { SportsFilter } from './interfaces/sports';
import { FindOneEvent } from './interfaces/eventById';
import { FindOneSportById } from './interfaces/eventFindCountsBySport';
import { PaginatedResult } from 'apps/gateway/common/interfaces/paginate';
import { Session } from 'apps/gateway/common/decorators/session.decorator';
import { RequestWithSession } from 'apps/gateway/common/interfaces/session.interface';
import { PostUpdateEventDto } from './dto/PostUpdateEventDto';
import { SqlService } from '@app/sql';
import helpers from 'apps/clients/src/utils/functions';
import { CreateEventDto } from './dto/createEventDto';
import { CreateOutcomeDto } from './dto/createOutcomeDto';
import { UpdateOutcomeDto } from './dto/updateOutcomeDto';

@ApiTags('Events')
@Controller(`v1/events`)
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly prisma: SqlService,
  ) {}

  /**
   * Add sports to events filters
   *
   * @param sport - The sport or sports to filter events
   * @param session - The info related with the client user session
   * @param filters - The events filters to apply
   *
   * @returns The updated events filters with the sport or sports added
   */
  async makeSportsFilter(sport, session, filters: EventsFilter): Promise<any> {
    // If sport is provided
    if (sport) {
      filters.sport = sport;
    } else {
      // If not provided by default filter by client's sports

      // Take the client config for sports

      // Look for the client by session data
      const clientObj = await this.prisma.client.findUnique({
        where: { id: session.client.id },
      });

      // Take the config of client
      const config = await helpers.getClientConfig(
        this.prisma,
        clientObj,
        helpers.usedForActionsEnum.Sports,
      );

      const sportsConfig = config?.sports;

      // If sportsUids are stablished into profile
      if (sportsConfig && sportsConfig.length > 0) {
        console.log('sportsConfig => ', sportsConfig);

        const sportsUids = sportsConfig
          .map((sport: any) => (sport.active ? sport.uid : null))
          .filter((sport: any) => sport !== null);

        filters.sport = sportsUids;
      }
    }
  }

  /**
   * Obtain all events from backend app
   */
  @Get(`/`)
  @ApiOperation({
    summary: 'Obtain a list of events from backend paginated and filtered',
  })
  @ApiBearerAuth()
  @ApiQuery({
    name: 'sport',
    required: false,
    description: 'For filter events by one ore more sports',
  })
  @ApiQuery({
    name: 'league',
    required: false,
    description: 'For filter events by one or more leagues',
  })
  @ApiQuery({
    name: 'country',
    required: false,
    description: 'For filter events by one or more countries',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description:
      'For filter events by status, Ej: No iniciado, En progreso, Finalizado, Manual, Cancelado',
    enum: ['nsy', 'in_progress', 'finished', 'manual', 'cancelled'],
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description:
      'To filter events whose start date is greater than or equal to a given date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description:
      'To filter events whose start date is less than or equal to a given date',
  })
  @ApiQuery({
    name: 'promoted',
    required: false,
    description: 'Type true for filter events by promoted',
  })
  @ApiQuery({
    name: 'outcomes',
    required: false,
    description:
      'Array of types of outcomes to return for each event. Ej: 6, 129',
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
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The events list',
    content: {
      'application/json': {
        examples: {
          'Events list response': {
            value: {
              statusCode: 200,
              message: 'ok',
              data: [
                {
                  name: 'Clemson Tigers vs LSU Tigers',
                  startDate: '2025-08-30T17:00:00.000Z',
                  status: 'nsy',
                  sport: {
                    name: 'Fútbol Americano',
                    id: 'a9c234d06335oetwc1a1i4j0',
                  },
                  country: {
                    name: 'Estados Unidos',
                    id: 'gluizn6dyjbypaxnqrnop9y3',
                  },
                  league: {
                    name: 'College',
                    id: 'xzt8na6hbr7zrafhx80jvkrh',
                  },
                  home: {
                    name: 'Clemson Tigers',
                    country: {
                      name: 'Estados Unidos',
                      id: 'gluizn6dyjbypaxnqrnop9y3',
                    },
                    id: 'e59mfjtq1yef82lgxpep8hui',
                  },
                  away: {
                    name: 'LSU Tigers',
                    country: {
                      name: 'Estados Unidos',
                      id: 'gluizn6dyjbypaxnqrnop9y3',
                    },
                    id: 'stw8tswbsqs68lg0vsb5hcdb',
                  },
                  id: 'jeg8una59pdi80zoszl95jip',
                  outocomes: [
                    {
                      id: 'x6capb3kmorgvn9m3jeq3ncp',
                      name: 'Under/Over Including Overtime',
                      type: '51',
                      odds: {
                        '1': {
                          order: '1',
                          priceDecimal: '1.80',
                          bet: 'Over',
                          priceAmerican: '-125',
                          line: '56.5',
                        },
                        '2': {
                          order: '2',
                          priceDecimal: '1.83',
                          bet: 'Under',
                          priceAmerican: '-120',
                          line: '56.5',
                        },
                      },
                    },
                    {
                      id: 'tuuxi0zwgdqr5e5sskv4zce1',
                      name: '12 Including Overtime',
                      type: '47',
                      odds: {
                        '1': {
                          order: '1',
                          priceDecimal: '1.63',
                          bet: '1',
                          priceAmerican: '-160',
                          line: '',
                        },
                        '2': {
                          order: '2',
                          priceDecimal: '2.04',
                          bet: '2',
                          priceAmerican: '+104',
                          line: '',
                        },
                      },
                    },
                    {
                      id: 'e3r0tqx2wm2b9c7kb05znldp',
                      name: 'Asian Handicap Including Overtime',
                      type: '49',
                      odds: {
                        '1': {
                          order: '1',
                          priceDecimal: '1.77',
                          bet: '1',
                          priceAmerican: '-130',
                          line: '-2.50',
                        },
                        '2': {
                          order: '2',
                          priceDecimal: '1.88',
                          bet: '2',
                          priceAmerican: '-114',
                          line: '2.50',
                        },
                      },
                    },
                  ],
                },
              ],
              meta: {
                total: 1,
                page: 1,
                pageSize: 10,
                totalPages: 1,
              },
            },
          },
        },
      },
    },
  })
  async findAll(
    @Session() session: RequestWithSession['clientUserSession'],
    @Query('sport') sport?: string[],
    @Query('league') league?: string[],
    @Query('country') country?: string[],
    @Query('status') status?: string,
    // startDate must be 3 minutes in the future
    @Query('startDate') startDate?: Date,
    // endDate must be 3 minutes and 14 days in the future
    @Query('endDate')
    endDate?: Date,
    @Query('promoted') promoted?: string,
    @Query('outcomes') outcomes?: string[],
    @Query('page') page: number = 1,
    @Query('take') take: number = 10,
  ): Promise<PaginatedResult<any>> {
    const filters: EventsFilter = {};

    filters.page = parseInt(page as any);
    filters.take = parseInt(take as any);

    // Check sports filter
    await this.makeSportsFilter(sport, session, filters);

    if (league) {
      filters.league = league;
    }
    if (country) {
      filters.country = country;
    }
    if (status) {
      filters.status = status;
    }
    if (startDate) {
      filters.startDate = startDate;
    }
    if (endDate) {
      filters.endDate = endDate;
    }
    if (promoted !== undefined) {
      filters.promoted = promoted.toLowerCase() === 'true';
    }

    // If user specify outcomes, we add them to the filters
    if (outcomes) {
      filters.outcomes = outcomes;
    }

    return this.eventsService.findAll(filters, session.client);
  }

  /**
   * Obtain all events from backend grouped by date and league
   */
  @Get(`grouped`)
  @ApiOperation({
    summary: 'Obtain a list of events from backend grouped by date and league',
  })
  @ApiBearerAuth()
  @ApiQuery({
    name: 'sport',
    required: false,
    description: 'For filter events by one ore more sports',
  })
  @ApiQuery({
    name: 'league',
    required: false,
    description: 'For filter events by one or more leagues',
  })
  @ApiQuery({
    name: 'country',
    required: false,
    description: 'For filter events by one or more countries',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description:
      'For filter events by status, Ej: No iniciado, En progreso, Finalizado, Manual, Cancelado',
    enum: ['nsy', 'in_progress', 'finished', 'manual', 'cancelled'],
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description:
      'To filter events whose start date is greater than or equal to a given date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description:
      'To filter events whose start date is less than or equal to a given date',
  })
  @ApiQuery({
    name: 'promoted',
    required: false,
    description: 'Type true for filter events by promoted',
  })
  @ApiQuery({
    name: 'outcomes',
    required: false,
    description:
      'Array of types of outcomes to return for each event. Ej: 6, 129',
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
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The events list grouped by date and league',
    content: {
      'application/json': {
        examples: {
          'Events list grouped response': {
            value: {
              statusCode: 200,
              data: {
                list: [
                  {
                    totalEvents: 92,
                    leagues: [
                      {
                        id: 'p1ygspq8xzcu8pqxeriqzsdd',
                        name: 'WNBA',
                        totalEvents: 2,
                        events: [
                          {
                            promoted: false,
                            name: 'Connecticut Sun vs Las Vegas Aces',
                            startDate: '2025-05-20T23:00:00.000Z',
                            status: 'nsy',
                            sport: {
                              name: 'Básquet',
                              id: 'yj8t6pdv4450esdu1j2k7rev',
                            },
                            country: {
                              name: 'Estados Unidos',
                              id: 'gluizn6dyjbypaxnqrnop9y3',
                            },
                            league: {
                              name: 'WNBA',
                              id: 'p1ygspq8xzcu8pqxeriqzsdd',
                            },
                            home: {
                              name: 'Connecticut Sun',
                              country: {
                                name: 'Estados Unidos',
                                id: 'gluizn6dyjbypaxnqrnop9y3',
                              },
                              id: 'ald4fixht2zozz6cnm8e2dzt',
                            },
                            away: {
                              name: 'Las Vegas Aces',
                              country: {
                                name: 'Estados Unidos',
                                id: 'gluizn6dyjbypaxnqrnop9y3',
                              },
                              id: 'kz1lflree4xmd0yoqzqmh62p',
                            },
                            id: 'xc7dkzsdzbdoe7lqthq6tpie',
                          },
                        ],
                      },
                    ],
                  },
                ],
                meta: {
                  total: 1,
                  page: 1,
                  pageSize: 10,
                  totalPages: 1,
                },
              },
            },
          },
        },
      },
    },
  })
  async findAllGrouped(
    @Session() session: RequestWithSession['clientUserSession'],
    @Query('sport') sport?: string[],
    @Query('league') league?: string[],
    @Query('country') country?: string[],
    @Query('status') status?: string,
    // startDate must be 3 minutes in the future
    @Query('startDate') startDate: Date = new Date(Date.now() + 3 * 60 * 1000),
    // endDate must be 3 minutes and 14 days in the future
    @Query('endDate')
    endDate: Date = new Date(
      Date.now() + 3 * 60 * 1000 + 14 * 24 * 60 * 60 * 1000,
    ),
    @Query('promoted') promoted?: string,
    @Query('outcomes') outcomes?: string[],
    @Query('page') page: number = 1,
    @Query('take') take: number = 10,
  ): Promise<PaginatedResult<any>> {
    const filters: EventsFilter = {};

    filters.page = parseInt(page as any);
    filters.take = parseInt(take as any);

    // Check sports filter
    await this.makeSportsFilter(sport, session, filters);

    if (league) {
      filters.league = league;
    }
    if (country) {
      filters.country = country;
    }
    if (status) {
      filters.status = status;
    }
    if (startDate) {
      filters.startDate = startDate;
    }
    if (endDate) {
      filters.endDate = endDate;
    }
    if (promoted !== undefined) {
      filters.promoted = promoted.toLowerCase() === 'true';
    }
    if (outcomes) {
      filters.outcomes = outcomes;
    }

    console.log(`Parametros recibidos: ${filters}`);

    return this.eventsService.findAllGrouped(filters, session.client);
  }

  //FIND EVENT BY ID
  @Get('/find/one/by/id')
  @ApiOperation({
    summary: 'Obtain event by id',
  })
  @ApiBearerAuth()
  @ApiQuery({
    name: 'id',
    description: 'Event Id',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Find event by Id',
    content: {
      'application/json': {
        examples: {
          'Event By Id': {
            value: {
              statusCode: 200,
              message: 'ok',
              data: [
                {
                  name: 'Ribeiro E / Roveri Sidney G vs Bueno G / Guillén Meza Á',
                  startDate: '2025-05-07T23:50:00.000Z',
                  status: 'inprogress',
                  sport: {
                    name: 'Tenis',
                    id: 'gyhdfe',
                  },
                  country: {
                    name: 'Challenger',
                    id: 'd74ehy36wa43z3t9qlpzglja',
                  },
                  league: {
                    name: 'ATP Challenger Santos, Brasil Dobles Masc.',
                    id: 'd74ehy36wa43z3t9qlpzglja',
                  },
                  home: {
                    name: 'Ribeiro E / Roveri Sidney G',
                    country: {
                      name: 'Challenger',
                      id: 'd74ehy36wa43z3t9qlpzglja',
                    },
                    id: 'hdy1xfy1z256gwefjcd49xvw',
                    away: {
                      name: 'Bueno G / Guillén Meza Á',
                      country: {
                        name: 'Challenger',
                        id: 'd74ehy36wa43z3t9qlpzglja',
                      },
                      id: 'xyfh0gtwtrzphydtdsuhzhns',
                    },
                    outcomes: [
                      {
                        id: 'xrrz2siuruglu3y2kq0lko3e',
                        name: '12',
                        type: '14',
                        odds: {
                          1: {
                            order: 1,
                            priceDecimal: '2.06',
                            bet: '1',
                            priceAmerican: '+106',
                            line: '',
                          },
                          2: {
                            order: 2,
                            priceDecimal: '2.06',
                            bet: '2',
                            priceAmerican: '+106',
                            line: '',
                          },
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Event By Id',
    content: {
      'application/json': {
        examples: {
          'Event By Id': {
            value: {
              error: {
                status: 400,
                message: 'Not found',
              },
              message: 'Not found',
            },
          },
        },
      },
    },
  })
  findEventById(
    @Session() session: RequestWithSession['clientUserSession'],
    @Query('id') id: string,
  ) {
    const params: FindOneEvent = {};

    params.id = id;
    return this.eventsService.findOneById(id, session.client);
  }

  //Obtain a list of Sports
  @Get('all/sports')
  @ApiOperation({
    summary: 'Obtain a list of sports paginated and filtered',
  })
  @ApiBearerAuth()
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
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'For filter sports by name',
  })
  @ApiQuery({
    name: 'isOnline',
    required: false,
    description: 'For filter sports thats are online or not',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sports list',
    content: {
      'application/json': {
        examples: {
          'Sports list response': {
            value: {
              statusCode: 200,
              message: 'ok',
              data: [
                {
                  _id: 'yj8t6pdv4450esdu1j2k7rev',
                  name: 'Básquet',
                },
                {
                  _id: 'kd5k0yq8v7hulqukp4zutuyx',
                  name: 'Béisbol',
                },
              ],
              meta: {
                total: 4,
                page: 1,
                pageSize: 10,
                totalPages: 1,
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Sport List,',
    content: {
      'application/json': {
        examples: {
          'Sport List': {
            value: {
              statusCode: 400,
              message: 'Not Found',
              data: [],
              meta: {
                total: 0,
                page: 0,
                pageSize: 0,
                totalPages: 0,
              },
            },
          },
        },
      },
    },
  })
  getList(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
    @Query('name') name?: string,
    @Query('isOnline') isOnline?: boolean,
  ) {
    const filters: SportsFilter = {};

    filters.page = parseInt(page as any);
    filters.pageSize = parseInt(pageSize as any);

    if (name) {
      filters.name = name;
    }

    if (isOnline) {
      filters.isOnline = isOnline;
    }

    return this.eventsService.findEventsAllSports(filters);
  }

  /**
   * Return a totals events grouped for sport, country and league
   */
  @Get('/grouped/totals')
  @ApiOperation({
    summary: 'Obtain a totals events grouped for sport, country and league',
  })
  @ApiBearerAuth()
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'For filter events by start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'For filter events by end date',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The totals events list grouped by sport, country and league',
    content: {
      'application/json': {
        examples: {
          'Events grouped list response': {
            value: {
              statusCode: 200,
              message: 'ok',
              data: [
                {
                  _id: 'vb9b7r2x2rug7lhlrbh152k4',
                  name: 'Voleibol',
                  totalEvents: 4,
                  countries: [
                    {
                      id: 'l3o9nhobcx3tyw610m1bd5i6',
                      name: 'Rusia',
                      totalEvents: 2,
                      leagues: [
                        {
                          id: 'zwm0me0nktz8u2v89np1gfhl',
                          name: 'Liga Pro',
                          totalEvents: 2,
                        },
                      ],
                    },
                    {
                      id: 'hy93zfua7a9mja7eevs7e2bp',
                      name: 'Hungría',
                      totalEvents: 2,
                      leagues: [
                        {
                          id: 'vwghreth49pq4wpv28fufdh8',
                          name: 'NB I Extraliga',
                          totalEvents: 2,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Grouped Totals',
    content: {
      'application/json': {
        examples: {
          'Grouped Totals': {
            value: {
              statusCode: 400,
              message: 'Not Found',
              data: [],
              meta: {
                total: 0,
                page: 0,
                pageSize: 0,
                totalPages: 0,
              },
            },
          },
        },
      },
    },
  })
  async getGroupedEventsTotals(
    @Session() session: RequestWithSession['clientUserSession'],
    @Req() request: Request,
    // startDate must be 3 minutes in the future
    @Query('startDate') startDate: Date = new Date(Date.now() + 3 * 60 * 1000),
    // endDate must be 3 minutes and 14 days in the future
    @Query('endDate')
    endDate: Date = new Date(
      Date.now() + 3 * 60 * 1000 + 14 * 24 * 60 * 60 * 1000,
    ),
  ) {
    const filters: any = {};

    if (startDate) {
      filters.startDate = startDate;
    }

    if (endDate) {
      filters.endDate = endDate;
    }

    // Check sports filter
    await this.makeSportsFilter(null, session, filters);

    return this.eventsService.getGroupedEventsTotals(filters);
  }

  @Get('/grouped/by/sport')
  @ApiOperation({
    summary: 'Grouped by sport Id',
  })
  @ApiBearerAuth()
  @ApiQuery({
    name: 'sport',
    description: 'Sport Id',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'For filter events by start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'For filter events by end date',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description:
      'For filter events by status, Ej: No iniciado, En progreso, Finalizado, Manual, Cancelado',
    enum: ['nsy', 'in_progress', 'finished', 'manual', 'cancelled'],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The totals events list grouped by sport, country and league',
    content: {
      'application/json': {
        examples: {
          'Events grouped list response': {
            value: {
              statusCode: 200,
              message: 'ok',
              data: [
                {
                  _id: 'vb9b7r2x2rug7lhlrbh152k4',
                  name: 'Voleibol',
                  totalEvents: 4,
                  countries: [
                    {
                      id: 'l3o9nhobcx3tyw610m1bd5i6',
                      name: 'Paraguay',
                      totalEvents: 2,
                      leagues: [
                        {
                          id: 'jbrmwfd3wb409him160y6ql1',
                          name: 'Segunda División',
                          totalEvents: 2,
                        },
                        {
                          id: 'iese442kz676zcycdib6z7u1',
                          name: 'Primera División, Apertura',
                          totalEvents: 1,
                        },
                      ],
                    },
                    {
                      id: 'hy93zfua7a9mja7eevs7e2bp',
                      name: 'China',
                      totalEvents: 2,
                      leagues: [
                        {
                          id: 'vwghreth49pq4wpv28fufdh8',
                          name: 'NB I Extraliga',
                          totalEvents: 2,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Grouped Totals',
    content: {
      'application/json': {
        examples: {
          'Grouped Totals': {
            value: {
              statusCode: 400,
              message: 'Not Found',
              data: [],
              meta: {
                total: 0,
                page: 0,
                pageSize: 0,
                totalPages: 0,
              },
            },
          },
        },
      },
    },
  })
  groupedBySport(
    @Query('sport') id: string,
    @Query('startDate') startDate: Date = new Date(Date.now() + 3 * 60 * 1000),
    // endDate must be 3 minutes and 14 days in the future
    @Query('endDate')
    endDate: Date = new Date(
      Date.now() + 3 * 60 * 1000 + 14 * 24 * 60 * 60 * 1000,
    ),
    @Query('status') status?: string,
  ) {
    const params: FindOneSportById = {};

    params.id = id;

    if (startDate) {
      params.startDate = startDate;
    }

    if (endDate) {
      params.endDate = endDate;
    }
    if (endDate) {
      params.status = status;
    }

    return this.eventsService.getGroupedBySportId(params);
  }

  /**
   * Update en event from admin
   */
  @Patch(':id')
  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    description: 'Event Id',
  })
  @ApiOperation({
    summary: 'Update an event from admin',
  })
  async updateEvent(@Param('id') id: string, @Body() data: PostUpdateEventDto) {
    return this.eventsService.updateEvent(id, data);
  }

  //Create Event

  @Post('admin/new/event')
  @ApiBearerAuth()
  async createEvent(@Body() body: CreateEventDto) {
    return this.eventsService.eventCreateOne(body);
  }

  @Post('admin/new/outcome')
  @ApiBearerAuth()
  async createOutcome(@Body() body: CreateOutcomeDto) {
    return this.eventsService.createOutcomeOne(body);
  }

  @Post('admin/update/outcome')
  @ApiQuery({
    name: 'id',
    description: 'Event Id',
  })
  @ApiBearerAuth()
  async updateOutcome(@Param('id') id: string, @Body() body: UpdateOutcomeDto) {
    console.log('id', id);
    return this.eventsService.updateOutcome(id, body);
  }
}
