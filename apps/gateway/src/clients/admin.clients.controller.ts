/**
 * Controller for separate the clients logic for administration
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  HttpStatus,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateClientDto } from 'apps/clients/src/entities/client.dto';
import { UpdateClientDto } from 'apps/clients/src/entities/client.update.dto';
import { ClientFilter } from 'apps/clients/src/interfaces/filter';
import { firstValueFrom } from 'rxjs';
import { ClientsGatewayService } from './clients.service';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateClientProfileDto } from 'apps/clients/src/entities/clientProfile.dto';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { isUUID } from 'class-validator';
import { isUrlAccessible } from './functions/url.validate';

@ApiTags('Managing Clients')
@Controller('v1/admin/clients')
export class AdminClientsController {
  constructor(
    private readonly clientsService: ClientsGatewayService,
    private readonly historicalNatsService: HistoricalNatsService,
  ) {}

  /**
   * Return all registered clients
   *
   * @returns All registered clients
   */
  @Get()
  @ApiOperation({ summary: 'Obtain a list of clients paginated and filtered' })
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
    description: 'For filter items by name',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'For filter items by status',
  })
  @ApiQuery({
    name: 'timezone',
    required: false,
    description: 'For filter items by timezone',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The clients list',
    content: {
      'application/json': {
        examples: {
          'Clients list response': {
            value: {
              statusCode: 200,
              data: {
                list: [
                  {
                    id: 14,
                    token: '57315dd35c70e6805e35a6adb70aac9a',
                    uid: 'b0d35111-86b9-4ebd-bebe-d0a4b6e5b1c2',
                    name: 'Christina Dayanis',
                    status: true,
                    timezone: 'EST',
                    created_at: '2025-03-04T18:45:24.966Z',
                  },
                  {
                    id: 13,
                    token: 'ae49ebea43fcfe5eae2a20d3bd796f74',
                    uid: '50faeb31-7779-4f39-9efb-c0f5934d0b96',
                    name: 'Christian Rosell',
                    status: true,
                    timezone: 'EST',
                    created_at: '2025-03-04T18:45:12.990Z',
                  },
                ],
                meta: {
                  total: 2,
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
  getClients(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
    @Query('name') name?: string,
    @Query('status') status?: string,
    @Query('timezone') timezone?: string,
  ) {
    try {
      const filter: ClientFilter = {};
      page = parseInt(page as any);
      pageSize = parseInt(pageSize as any);

      if (name) {
        filter.name = name;
      }
      if (status !== undefined) {
        filter.status = status === `true`;
      }
      if (timezone) {
        filter.timezone = timezone;
      }

      return this.clientsService.clientsFindAll({ page, pageSize, filter });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Register a new client
   *
   * @param client The new client data
   * @returns The new client data
   */
  @Post()
  @ApiOperation({ summary: 'Register a new client into database' })
  @ApiBody({
    type: CreateClientDto,
    required: true,
    description: 'The necesary data for create a client',
  })
  @ApiBody({
    type: Object,
    description: 'The information for create a client',
    examples: {
      'Example data for create a client': {
        value: {
          name: 'BetsOverWorld',
          status: true,
          timezone: 'America/Havana',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The new client data',
    content: {
      'application/json': {
        examples: {
          'Created client response': {
            value: {
              statusCode: 201,
              data: {
                id: 17,
                uid: 'b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876',
                name: 'Cliente La Liga',
                status: true,
                token: '5354b19ac1dd5213bff445ad2e8903c5',
                timezone: 'EST',
                created_at: '2025-03-07T19:03:28.198Z',
              },
            },
          },
        },
      },
    },
  })
  async createClient(@Body() client: CreateClientDto) {
    try {
      console.log(`gateway createClient`, client);
      return this.clientsService.createClient(client);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Return a client
   *
   * @param clientUid The client uid
   * @returns The client data
   */
  @Get(`/:uid`)
  @ApiOperation({ summary: 'Obtain a client information' })
  @ApiParam({
    name: 'uid',
    description: 'The client universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The client information',
    content: {
      'application/json': {
        examples: {
          'Client response': {
            value: {
              statusCode: 200,
              data: {
                id: 17,
                uid: 'b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876',
                name: 'Cliente La Liga',
                status: true,
                token: '5354b19ac1dd5213bff445ad2e8903c5',
                timezone: 'EST',
                created_at: '2025-03-07T19:03:28.198Z',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found exception',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Client with ID b3e814a9-0a7b-43f8-b3a5-2ded6b7b9878 not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async getClient(@Param('uid') clientUid: string) {
    try {
      const client = await firstValueFrom(
        this.clientsService.clientsFindOne(clientUid),
      );
      if (!client) {
        throw new NotFoundException(`Client with ID ${clientUid} not found.`);
      }
      return client;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update a client information
   *
   * @param clientUid: string The client uid
   * @param updateData: UpdateClientDto The data to update
   * @returns Client A updated client info
   */
  @Patch(`/:uid`)
  @ApiOperation({ summary: 'Update a client information' })
  @ApiParam({
    name: 'uid',
    description: 'The client universally unique identifier (uuid)',
  })
  @ApiBody({
    type: UpdateClientDto,
    description: 'The client information to be updated',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The updated client information',
    content: {
      'application/json': {
        examples: {
          'Client response': {
            value: {
              statusCode: 200,
              data: {
                id: 17,
                uid: 'b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876',
                name: 'Cliente La Liga | Deportes en Vivo',
                status: true,
                token: '5354b19ac1dd5213bff445ad2e8903c5',
                timezone: 'UTC',
                created_at: '2025-03-07T19:03:28.198Z',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found exception',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Client with ID b3e814a9-0a7b-43f8-b3a5-2ded6b7b9878 not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async updateClient(
    @Param('uid') clientUid: string,
    @Body() updateData: UpdateClientDto,
  ) {
    try {
      const updatedClient = await firstValueFrom(
        this.clientsService.clientsUpdate(clientUid, updateData),
      );

      if (!updatedClient) {
        throw new NotFoundException(`Client with ID ${clientUid} not found.`);
      }

      return updatedClient;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Destroy a client
   *
   * @param clientUid The client uid
   * @returns The response
   */
  @Delete(`/:uid`)
  @ApiOperation({
    summary: 'Destroy a client and all related information about it',
  })
  @ApiParam({
    name: 'uid',
    description: 'The client universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The client information',
    content: {
      'application/json': {
        examples: {
          'Client response': {
            value: {
              statusCode: 200,
              data: {
                id: 17,
                uid: 'b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876',
                name: 'Cliente La Liga',
                status: true,
                token: '5354b19ac1dd5213bff445ad2e8903c5',
                timezone: 'EST',
                created_at: '2025-03-07T19:03:28.198Z',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found exception',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Client with ID b3e814a9-0a7b-43f8-b3a5-2ded6b7b9878 not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async destroyClient(@Param('uid') clientUid: string) {
    try {
      const client = await firstValueFrom(
        this.clientsService.clientsDestroy(clientUid),
      );

      if (!client) {
        throw new NotFoundException(`Client with ID ${clientUid} not found.`);
      }

      return client;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get client profile information
   *
   * @param clientUid The client uid
   * @returns The client profile data
   */
  @Get('profile/:uid')
  @ApiOperation({
    summary:
      'Obtain a client profile information; the links provided for validate his users, currencies and more',
  })
  @ApiParam({
    name: 'uid',
    description: 'The client universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The client profile information',
    content: {
      'application/json': {
        examples: {
          'Client response': {
            value: {
              statusCode: 200,
              data: {
                client: {
                  uid: '51d65e8f-91e3-4753-b526-e0c19bffb83b',
                  name: 'XBET Rosell',
                  status: true,
                  token: '9e724324866aaecdc0b436b7ad3e2318',
                  timezone: 'America/Havana',
                  created_at: '2025-05-21T21:12:18.702Z',
                },
                profile: {
                  uid: '618c613b-b4ac-47e5-8f3a-190372d4fd29',
                  validate_link:
                    'http://localhost:3000/v1/fake/clients/validate',
                  balance_link: 'http://localhost:3000/v1/fake/clients/balance',
                  credit_link: 'http://localhost:3000/v1/fake/clients/credit',
                  debit_link: 'http://localhost:3000/v1/fake/clients/debit',
                  achievement_format: 'DECIMAL',
                  type: 'Online',
                  template: 'templateName',
                  theme: 'themeName',
                  inherits_from: {
                    name: 'TELEREBELDE',
                    uid: '99f817be-8d0e-4b07-aaf0-e40a60baacb6',
                    status: true,
                  },
                  main_currency: {
                    uid: '8cd3da9b-37b7-4ccb-90b1-4abcd3605fe7',
                    name: 'EUROS',
                    prefix: 'EUR',
                  },
                  timezone: 'America/Havana',
                  sports: [
                    {
                      uid: 'rdqqna4bb2fd79kx78sav9g0',
                      name: 'Baseball',
                      order: 2,
                      active: true,
                    },
                    {
                      uid: 'zdp73haaxc6mmk2k6scxxkam',
                      name: 'Boxeo',
                      order: 3,
                      active: false,
                    },
                    {
                      uid: 'eu2lr2xe9rr0ymq05q58jy1b',
                      name: 'MMA',
                      order: 1,
                      active: true,
                    },
                  ],
                },
                currencies: [
                  {
                    uid: '5ffa7217-951a-4de6-aa18-85de889edb4b',
                    name: 'USD',
                    prefix: 'USD',
                    status: true,
                  },
                  {
                    uid: '3fe776d6-289f-42c3-be63-4991c07ab6d1',
                    name: 'PESO CUBANO',
                    prefix: 'CUP',
                    status: true,
                  },
                ],
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Profile not found exception',
    content: {
      'application/json': {
        examples: {
          'Profile not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Profile for client with ID b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876 not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async getClientProfile(@Param('uid') clientUid: string) {
    // Validate the client UID
    if (!isUUID(clientUid)) {
      console.log(`Invalid client UID: {clientUid}`);
      throw new UnprocessableEntityException('Client ID must be a valid UUID');
    }

    const profile = await firstValueFrom(
      this.clientsService.clientsGetProfile(clientUid),
    );

    if (!profile) {
      throw new NotFoundException(
        `Profile for client with ID ${clientUid} not found.`,
      );
    }

    return profile;
  }

  /**
   * Validate the combinations param into update client profile request
   * @param combinations The object with outcomes combinations by sport
   * @returns If is valid or not
   */
  private validateCombinations(combinations: any): boolean {
    if (typeof combinations !== 'object' || Array.isArray(combinations)) {
      return false;
    }

    return Object.entries(combinations).every(([sportId, outcomes]) => {
      return (
        typeof sportId === 'string' &&
        Array.isArray(outcomes) &&
        outcomes.length === 2 &&
        outcomes.every((outcome) => typeof outcome === 'string')
      );
    });
  }

  /**
   * Validate the bettypes param into update client profile request
   *
   * The format of data must be a object with keys and values, where
   * keys represents a sport uid on backend and values an array or bettypes ordered
   * with additional data
   *
   * @param bettypes The array of object with bettypes related with client
   * @returns If is valid or not
   */
  private validateBettypes(bettypes: any): boolean {
    // Validate if bettypes is an object and not an array
    if (typeof bettypes !== 'object' || Array.isArray(bettypes)) {
      return false;
    }

    // Validate each entry in bettypes object
    return Object.entries(bettypes).every(([sportId, betTypesList]) => {
      // Validate if sportId is string
      if (typeof sportId !== 'string') {
        return false;
      }

      // Validate if betTypesList is an array
      if (!Array.isArray(betTypesList)) {
        return false;
      }

      // validate each entry in betTypesList array
      return betTypesList.every((betType) => {
        // Validate if each is an object
        if (typeof betType !== 'object' || Array.isArray(betType)) {
          return false;
        }

        // Validate the props are corrects
        return (
          typeof betType.uid === 'string' &&
          typeof betType.order === 'number' &&
          typeof betType.active === 'boolean' &&
          typeof betType.promoted === 'boolean'
        );
      });
    });
  }

  /**
   * Validate the data for ticket users info param
   *
   * @param ticketUsersInfo The array of objects
   * @returns If is valid or not
   */
  private validateTicketUsersInfo(ticketUsersInfo: any): boolean {
    // Validate if ticketUsersInfo is an array
    if (!Array.isArray(ticketUsersInfo)) {
      return false;
    }

    let hasRequired = false;

    const isValid = ticketUsersInfo.every((item) => {
      const valid =
        typeof item === 'object' &&
        typeof item.info === 'string' &&
        typeof item.description === 'string' &&
        typeof item.required === 'boolean';

      if (valid && item.required) {
        hasRequired = true;
      }

      return valid;
    });

    return isValid && hasRequired;
  }

  /**
   * Update a client profile information
   *
   * @param clientUid: string  The client uid
   * @param updateData: CreateClientProfileDto The profile data to update
   * @returns The client profile data
   */
  @Post('profile/:uid')
  @ApiOperation({ summary: 'Update a client profile information' })
  @ApiParam({
    name: 'uid',
    description: 'The client universally unique identifier (uuid)',
  })
  @ApiBody({
    type: Object,
    description:
      'The information for update a client profile, like links, currencies and more',
    examples: {
      'Example data for update client profile': {
        value: {
          validate_link: 'http://localhost:3000/v1/fake/clients/validate',
          balance_link: 'http://localhost:3000/v1/fake/clients/balance',
          credit_link: 'http://localhost:3000/v1/fake/clients/credit',
          debit_link: 'http://localhost:3000/v1/fake/clients/debit',
          achievement_format: 'DECIMAL',
          currencies: [
            '5ffa7217-951a-4de6-aa18-85de889edb4b',
            '3fe776d6-289f-42c3-be63-4991c07ab6d1',
          ],
          main_currency: '5ffa7217-951a-4de6-aa18-85de889edb4b',
          timezone: 'America/Havana',
          type: 'Online',
          template: 'templateName',
          theme: 'themeName',
          inherits_from_client: '85de889e-4de6-951a-aa18-db4b5ffa7217',
          // The maximum odds allowed for this client into one bet
          max_odds: 10,
          // The outcomes combination for combo bet allowed by sports
          combinations: {
            sportUid: ['Under/Over', '1X2'],
          },
          // Direct relation of client with sports
          sports: [
            {
              uid: 'p424bnde35aejupw065p4sjb',
              order: 2,
              active: true,
            },
            {
              uid: 'vcfipwlritsqz5ror10my9mn',
              order: 3,
              active: false,
            },
            {
              uid: 'scxop6zjedt9pe2eib9hho29',
              order: 1,
              active: true,
            },
          ],
          // Direct relation of client with bettypes by sports
          bettypes: {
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
        },
      },
      'Example data for remove inherits client relation': {
        value: {
          validate_link: 'http://localhost:3000/v1/fake/clients/validate',
          inherits_from_client: 'destroy-inherits',
        },
      },
      'Example data for update combinations': {
        value: {
          validate_link: 'http://localhost:3000/v1/fake/clients/validate',
          combinations: {
            sportUid1: ['Under/Over', '1X2'],
            sportUid2: ['Under/Over', '1X2'],
          },
        },
      },
      'Example data for set sports related with client': {
        value: {
          validate_link: 'http://localhost:3000/v1/fake/clients/validate',
          // Direct relation of client with sports
          sports: [
            {
              uid: 'p424bnde35aejupw065p4sjb',
              order: 2,
              active: true,
            },
            {
              uid: 'vcfipwlritsqz5ror10my9mn',
              order: 3,
              active: false,
            },
            {
              uid: 'scxop6zjedt9pe2eib9hho29',
              order: 1,
              active: true,
            },
          ],
        },
      },
      'Example request for set bettypes by sports': {
        value: {
          validate_link: 'http://localhost:3000/v1/fake/clients/validate',
          // Direct relation of client with bettypes by sports
          bettypes: {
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
        },
      },
      'Example data for set ticket users required information for make a bet': {
        value: {
          validate_link: 'http://localhost:3000/v1/fake/clients/validate',
          // Client configuration for info for non session users to bet
          ticketUsersInfo: [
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
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The client profile information',
    content: {
      'application/json': {
        examples: {
          'Client response': {
            value: {
              statusCode: HttpStatus.CREATED,
              data: {
                client: {
                  uid: '51d65e8f-91e3-4753-b526-e0c19bffb83b',
                  name: 'XBET Rosell',
                  status: true,
                  token: '9e724324866aaecdc0b436b7ad3e2318',
                  timezone: 'America/Havana',
                  created_at: '2025-05-21T21:12:18.702Z',
                },
                profile: {
                  uid: '618c613b-b4ac-47e5-8f3a-190372d4fd29',
                  validate_link:
                    'http://localhost:3000/v1/fake/clients/validate',
                  balance_link: 'http://localhost:3000/v1/fake/clients/balance',
                  credit_link: 'http://localhost:3000/v1/fake/clients/credit',
                  debit_link: 'http://localhost:3000/v1/fake/clients/debit',
                  achievement_format: 'DECIMAL',
                  type: 'Online',
                  template: 'templateName',
                  inherits_from: {
                    name: 'TELEREBELDE',
                    uid: '99f817be-8d0e-4b07-aaf0-e40a60baacb6',
                    status: true,
                  },
                  main_currency: {
                    uid: '8cd3da9b-37b7-4ccb-90b1-4abcd3605fe7',
                    name: 'EUROS',
                    prefix: 'EUR',
                  },
                },
                currencies: [
                  {
                    uid: '5ffa7217-951a-4de6-aa18-85de889edb4b',
                    name: 'USD',
                    prefix: 'USD',
                    status: true,
                  },
                  {
                    uid: '3fe776d6-289f-42c3-be63-4991c07ab6d1',
                    name: 'PESO CUBANO',
                    prefix: 'CUP',
                    status: true,
                  },
                ],
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Profile not found exception',
    content: {
      'application/json': {
        examples: {
          'Profile not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Profile for client with ID b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876 not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async updateClientProfile(
    @Param('uid') clientUid: string,
    @Body() updateData: object,
  ) {
    try {
      // Validate the client UID
      if (!isUUID(clientUid)) {
        throw new UnprocessableEntityException(
          'Client ID must be a valid UUID',
        );
      }

      const updateClientProfileData: CreateClientProfileDto = {
        client_uid: clientUid,
        validate_link: updateData['validate_link'] ?? null,
      };

      if (!updateClientProfileData.validate_link) {
        throw new UnprocessableEntityException(
          'Validation link is required for client profile',
        );
      } else {
        const accessible = await isUrlAccessible(
          `${updateClientProfileData.validate_link}`,
        );
        if (!accessible) {
          throw new UnprocessableEntityException(
            'Validation link is not accessible',
          );
        }
      }

      if (updateData['balance_link']) {
        const accessible = await isUrlAccessible(updateData['balance_link']);
        if (!accessible) {
          throw new UnprocessableEntityException(
            'Balance link is not accessible',
          );
        }
        updateClientProfileData.balance_link = updateData['balance_link'];
      }
      if (updateData['credit_link']) {
        const accessible = await isUrlAccessible(updateData['credit_link']);
        if (!accessible) {
          throw new UnprocessableEntityException(
            'Credit link is not accessible',
          );
        }
        updateClientProfileData.credit_link = updateData['credit_link'];
      }
      if (updateData['debit_link']) {
        const accessible = await isUrlAccessible(updateData['debit_link']);
        if (!accessible) {
          throw new UnprocessableEntityException(
            'Debit link is not accessible',
          );
        }
        updateClientProfileData.debit_link = updateData['debit_link'];
      }
      if (updateData['achievement_format']) {
        updateClientProfileData.achievement_format =
          updateData['achievement_format'];
      }
      if (updateData['currencies']) {
        updateClientProfileData.currencies = updateData['currencies'];
      }
      if (updateData['template']) {
        updateClientProfileData.template = updateData['template'];
      }
      if (updateData['theme']) {
        updateClientProfileData.theme = updateData['theme'];
      }
      if (updateData['main_currency']) {
        updateClientProfileData.main_currency = updateData['main_currency'];
      }
      if (updateData['timezone']) {
        updateClientProfileData.timezone = updateData['timezone'];
      }
      if (updateData['type']) {
        updateClientProfileData.type = updateData['type'];
      }
      if (updateData['inherits_from_client']) {
        updateClientProfileData.inherits_from_client =
          updateData['inherits_from_client'];
      }
      if (updateData['max_odds']) {
        updateClientProfileData.max_odds = updateData['max_odds'];
      }
      if (updateData['sports']) {
        updateClientProfileData.sportsUids = updateData['sports'];
      }
      // If combinations is provided
      if (updateData['combinations']) {
        if (!this.validateCombinations(updateData['combinations'])) {
          throw new UnprocessableEntityException(
            'Combinations must be an object where keys are sport IDs and values are arrays of exactly 2 strings',
          );
        }
        updateClientProfileData.combinations = updateData['combinations'];
      }

      // If bettypes is provided
      if (updateData['bettypes']) {
        if (!this.validateBettypes(updateData['bettypes'])) {
          throw new UnprocessableEntityException(
            `Bettypes must be an object where its keys are the sport's uid and the values ​​are the ordered bet types.`,
          );
        }
        updateClientProfileData.bettypesUids = updateData['bettypes'];
      }

      // If ticketUsersInfo is provided
      if (updateData['ticketUsersInfo']) {
        if (!this.validateTicketUsersInfo(updateData['ticketUsersInfo'])) {
          throw new UnprocessableEntityException(
            `Ticket Users info must be an object with keys info, description and required and at least one item must be required.`,
          );
        }
        updateClientProfileData.ticketUsersInfo = updateData['ticketUsersInfo'];
      }

      const profile = await firstValueFrom(
        this.clientsService.clientsUpdateProfile(updateClientProfileData),
      );

      if (!profile) {
        throw new NotFoundException(
          `Profile for client with ID ${clientUid} not found.`,
        );
      }

      return profile;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get client users information
   *
   * @param clientUid The client uid
   * @returns The client users list
   */
  @Get('users/:uid')
  @ApiOperation({ summary: 'Obtain a list of users of a client' })
  @ApiParam({
    name: 'uid',
    description: 'The client universally unique identifier (uuid)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The users list information',
    content: {
      'application/json': {
        examples: {
          'Users response': {
            value: {
              statusCode: HttpStatus.OK,
              data: [
                {
                  uid: 'dac6454e-7935-48d4-82b0-36803c72a059',
                  username: 'Fake User # 2',
                  email: 'fake.user2@example.com',
                  token: '5ef9b24e-fae4-4962-9fe1-6fa404cdf826',
                  status: true,
                },
              ],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found exception',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Client with ID b3e814a9-0a7b-43f8-b3a5-2ded6b7b9876 not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async getClientUsers(@Param('uid') clientUid: string) {
    try {
      const users = await firstValueFrom(
        this.clientsService.clientsGetUsers(clientUid),
      );

      if (!users) {
        throw new NotFoundException(
          `Users for client with ID ${clientUid} not found.`,
        );
      }

      return users;
    } catch (error) {
      throw error;
    }
  }

  @Get('users/reset/data')
  @ApiOperation({ summary: 'Clean the client users table data on database' })
  async cleanClientUsersTable() {
    try {
      return this.clientsService.cleanClientUsersTable();
    } catch (error) {
      throw error;
    }
  }
}
