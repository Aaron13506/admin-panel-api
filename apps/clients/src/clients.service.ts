import { SqlService } from '@app/sql';
import {
  Body,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  Param,
  UnauthorizedException,
} from '@nestjs/common';
import { Client, ClientProfile, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { CreateClientDto } from './entities/client.dto';
import { UpdateClientDto } from './entities/client.update.dto';
import { ClientFilter } from './interfaces/filter';
import { PaginatedResult } from '../../gateway/common/interfaces/paginate';
import { CreateClientProfileDto } from './entities/clientProfile.dto';
import {
  AuthenticateUserDto,
  IAuthResponse,
  ISessionToken,
} from './interfaces/auth';
import axios from 'axios';
import * as moment from 'moment';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import helpers from './utils/functions';
import { OperateUserWalletDto } from './entities/user.wallet.op.dto';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { firstValueFrom } from 'rxjs';
import {
  collectSportUids,
  validateAndMapSports,
} from 'apps/gateway/common/functions/sports.utils';

/**
 * Generate a random token of {size} hexadecimals characters
 * @returns string The token
 */
const generateUniqueToken = (size = 16): string => {
  return randomBytes(size).toString('hex');
};

// Client include query for reuse
const clientIncludeQuery = {
  profile: {
    select: {
      uid: true,
      validate_link: true,
      balance_link: true,
      credit_link: true,
      debit_link: true,
      achievement_format: true,
      type: true,
      template: true,
      theme: true,
      max_odds: true,
      combinations: true,
      sportsUids: true,
      bettypesUids: true,
      ticket_users_info: true,
      inherits_from: {
        select: {
          name: true,
          uid: true,
          status: true,
        },
      },
    },
  },
  clientCurrencies: {
    include: {
      currency: {
        select: {
          uid: true,
          name: true,
          prefix: true,
          status: true,
        },
      },
    },
  },
} as const;

@Injectable()
export class ClientsService {
  private readonly logger = new Logger(ClientsService.name);

  constructor(
    private readonly prisma: SqlService,
    private readonly historicalNatsService: HistoricalNatsService,
    @Inject('BACKEND_SERVICE') private backendNats: ClientProxy,
  ) {}

  // Manage local errors
  private manageLocalError = (error, fname) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw new RpcException({
        response: {
          message: `${error.code ?? 500} => ${error.meta?.modelName ?? 'Prisma'} - ${error.meta?.message ?? 'PrismaClientKnownRequestError'}`,
          statusCode: 500,
          fname: fname || 'manageLocalError',
        },
      });
    } else {
      throw error;
    }
  };

  /**
   * Return all registered clients
   * @returns The primsa promise response
   */
  async findAll(
    page: number = 1,
    pageSize: number = 10,
    filter?: ClientFilter,
  ): Promise<PaginatedResult<Client>> {
    try {
      const where: Prisma.ClientWhereInput = {};

      if (filter?.name) {
        where.name = {
          contains: filter.name,
          mode: 'insensitive',
        };
      }
      if (filter?.status !== undefined) {
        where.status = filter.status;
      }
      if (filter?.timezone) {
        where.timezone = filter.timezone;
      }

      // Fields to select
      const select = {
        id: true,
        token: true,
        uid: true,
        name: true,
        status: true,
        timezone: true,
        created_at: true,
      };

      const [total, clients] = await Promise.all([
        this.prisma.client.count({ where }),
        this.prisma.client.findMany({
          where,
          select,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { created_at: 'desc' },
        }),
      ]);

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'list clients',
        details: 'clients',
        observations: 'List of clients',
        model_type: 'Client',
        model_id: -1,
      });

      return {
        list: clients,
        meta: {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    } catch (error) {
      this.manageLocalError(error, 'Client Service => findAll');
    }
  }

  /**
   * Register a new client into DB
   *
   * @param client: CreateClientDto The client data
   * @returns The prisma promise response
   */
  async create(@Body() client: CreateClientDto): Promise<Client> {
    try {
      const token = generateUniqueToken();
      const data = {
        ...client,
        token,
      };

      const newoClient = await this.prisma.client.create({ data });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'create client',
        details: JSON.stringify(newoClient),
        observations: 'Registering a new client',
        model_type: 'Client',
        model_id: newoClient.id,
      });

      return newoClient;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => create');
    }
  }

  /**
   * Return a client
   *
   * @param clientUid: string The client uid
   * @returns The client data
   */
  async show(@Param(`uid`) clientUid: string): Promise<Client | null> {
    try {
      const client = await this.prisma.client.findUniqueOrThrow({
        where: { uid: clientUid },
      });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'show client',
        details: JSON.stringify(client),
        observations: 'Obtaining a client information',
        model_type: 'Client',
        model_id: client.id,
      });

      return client;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => show');
    }
  }

  /**
   * Update the client
   *
   * @param clientUid: string The client uid
   * @param updateData: UpdateClientDto The updated data for client
   * @returns The updated client data
   */
  async update(
    clientUid: string,
    updateData: UpdateClientDto,
  ): Promise<Client> {
    try {
      // For preventing token update
      const { token, ...safeUpdateData } = updateData;
      console.log(token);

      const client = await this.prisma.client.update({
        where: { uid: clientUid },
        data: safeUpdateData,
      });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'update client',
        details: JSON.stringify(client),
        observations: 'Updating a client information',
        model_type: 'Client',
        model_id: client.id,
      });

      return client;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => update');
    }
  }

  /**
   * Delete a client
   *
   * @param clientUid: string The client uid
   * @param updateData: UpdateClientDto The updated data for client
   * @returns The updated client data
   */
  async destroy(clientUid: string): Promise<Client | null> {
    try {
      // Look at the client
      const client = await this.prisma.client.findFirst({
        where: {
          uid: clientUid,
        },
      });

      if (!client) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: 'delete client',
          details: `Client with ID ${clientUid} not found.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new NotFoundException(`Client with ID ${clientUid} not found.`);
      }

      /**
       * Client dependencies
       *  1 - ClientProfile
       *  2 - ClientUsers
       *  3 - ClientUsersSessions
       *  4 - ClientCurrency
       */

      // Delete the clients currency relationships
      try {
        const clientsCurrencies = await this.prisma.clientCurrency.deleteMany({
          where: { client_id: client.id },
        });

        console.log(`Destroyed clints currencies :`, clientsCurrencies);
      } catch (error) {
        console.error(`Error destroying clients currencies:`, error);
      }

      // First delete the clients users sessions
      try {
        const clientsUsersSessions =
          await this.prisma.clientUserSession.deleteMany({
            where: { client_id: client.id },
          });

        console.log(`Destroyed clints users sessions :`, clientsUsersSessions);
      } catch (error) {
        console.error(`Error destroying clients users session:`, error);
      }

      // Second delete the clients users
      try {
        const clientsUsers = await this.prisma.clientUser.deleteMany({
          where: { client_id: client.id },
        });

        console.log(`Destroyed users:`, clientsUsers);
      } catch (error) {
        console.error(`Error destroying clients users:`, error);
      }

      // Third delete the client profile
      try {
        const profileExists = await this.prisma.clientProfile.findUnique({
          where: { client_id: client.id },
        });

        if (profileExists) {
          await this.prisma.clientProfile.delete({
            where: { client_id: client.id },
          });
        }
      } catch (error) {
        console.error(`Error destroying client profile:`, error);
      }

      // Finally delete the client
      await this.prisma.client.delete({
        where: { id: client.id },
      });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'delete client',
        details: JSON.stringify(client),
        observations: 'Deleting a client related information',
        model_type: 'Client',
        model_id: client.id,
      });

      return client;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => destroy');
    }
  }

  /**
   * Return the client profile information
   *
   * @param clientUid: string The client uid
   * @returns The profile data
   */
  async getClientProfile(clientUid: string): Promise<any | null> {
    console.log(`Client Uid`, clientUid);

    try {
      // First search for client
      const client = await this.prisma.client.findUniqueOrThrow({
        where: { uid: clientUid },
        include: clientIncludeQuery,
      });

      if (!client) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: 'obtain client profile',
          details: `Client with ID ${clientUid} not found.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message: `Profile for client with ID ${clientUid} not found.`,
            statusCode: 404,
            fname: 'getClientProfile',
          },
        });
      }

      // Find main currency
      const mainCurrency = await this.prisma.clientCurrency.findFirst({
        where: {
          client_id: client.id,
          main: true,
        },
        include: {
          currency: {
            select: {
              uid: true,
              name: true,
              prefix: true,
            },
          },
        },
      });

      // Get all unique sport UIDs
      const sportUids = Array.from(
        collectSportUids({
          combinations: client.profile?.combinations,
          bettypesUids: client.profile?.bettypesUids,
          sportsUids: client.profile?.sportsUids,
        }),
      );
      console.log(`Collected sports uids => `, sportUids);

      // If we have sports to validate, get their info from backend
      let sportsMap = new Map();
      if (sportUids.length > 0) {
        console.log(`Looking for sports at backend ...`);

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

      const { profile, clientCurrencies, ...rclient } = client;
      const { id, ...finalClient } = rclient;
      const { sportsUids, bettypesUids, combinations, ...restProfile } =
        profile || {};
      console.log(id, sportsUids, bettypesUids, combinations);

      const response = {
        client: finalClient,
        config: await helpers.EnrichedConfig(
          this.prisma,
          client,
          helpers.usedForActionsEnum.Profile,
          this.backendNats,
        ),
        profile: {
          ...restProfile,
          sports: helpers.EnrichSportsInfo(
            sportsMap,
            client.profile.sportsUids,
          ),
          bettypes: await helpers.EnrichBettypesInfo(
            sportsMap,
            client.profile.bettypesUids,
            this.prisma,
          ),
          combinations: helpers.EnrichCombinationsInfo(
            sportsMap,
            client.profile.combinations,
          ),
          main_currency: mainCurrency?.currency || null,
        },
        currencies: clientCurrencies.map((cc) => cc.currency),
      };

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'obtain client profile',
        details: JSON.stringify(response),
        observations: 'Consulting a client profile',
        model_type: 'Client',
        model_id: client.id,
      });

      return response;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => getClientProfile');
    }
  }

  /**
   * Update a client profile information
   *
   * @param updateData: CreateClientProfileDto The client uid
   * @returns The profile data
   */
  async updateClientProfile(
    updateData: CreateClientProfileDto,
  ): Promise<any | null> {
    try {
      console.log(`client service => updateProfile`, updateData);

      // First search for client
      const client = await this.prisma.client.findUnique({
        where: { uid: updateData.client_uid },
        include: {
          profile: {
            select: {
              template: true,
            },
          },
        },
      });

      if (!client) {
        // Register the failed operation
        this.historicalNatsService.registrar({
          operation_type: 'update client profile',
          details: `Client with ID ${updateData.client_uid} not found.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message: `Client with ID ${updateData.client_uid} not found.`,
            statusCode: 404,
            fname: 'updateClientProfile',
          },
        });
      }

      console.log(`Client found`, client);

      // For remove client inherits relation the parameter must be 'destroy-inherits'
      let inherits_from_id =
        updateData.inherits_from_client === 'destroy-inherits' ? null : -1;

      // Look for client who which it inherits its configuration if provided
      if (updateData.inherits_from_client && inherits_from_id !== null) {
        console.log(`Looking for inherits client`);

        const inheritsClient = await this.prisma.client.findUnique({
          where: { uid: updateData.inherits_from_client },
        });

        if (!inheritsClient) {
          // Register the failed operation
          this.historicalNatsService.registrar({
            operation_type: 'update client profile',
            details: `Client for inherits with ID ${updateData.inherits_from_client} not found.`,
            observations: 'error',
            model_type: 'Client',
            model_id: null,
          });

          throw new RpcException({
            response: {
              message: `Client for inherits with ID ${updateData.inherits_from_client} not found.`,
              statusCode: 404,
              fname: 'updateClientProfile',
            },
          });
        }

        console.log(`Inherits Client found`, inheritsClient);
        inherits_from_id = inheritsClient.id;
      }

      // Remove client_uid, currencies, main_currency, timezone and inherits_from_client from data to be saved
      const {
        client_uid,
        currencies,
        main_currency,
        timezone,
        inherits_from_client,
        combinations, // contains sports ids
        sportsUids, // contains sports ids
        bettypesUids, // contains sports ids
        ticketUsersInfo, // required info for non sessions users where betting
        ...profileData
      } = {
        ...updateData,
        ...(inherits_from_id !== -1 ? { inherits_from_id } : []),
      };

      profileData['ticket_users_info'] = ticketUsersInfo;

      // Use the functions to validate sports
      const { validBettypes, validCombinations, validSportsUids } =
        await validateAndMapSports(
          this.backendNats,
          {
            combinations,
            bettypesUids,
            sportsUids,
          },
          this.logger,
        );

      // Update profile data with validated values
      if (combinations && validCombinations) {
        profileData['combinations'] = validCombinations;
      }
      if (bettypesUids && validBettypes) {
        profileData['bettypesUids'] = validBettypes;
      }
      if (sportsUids && validSportsUids) {
        profileData['sportsUids'] = validSportsUids;
      }

      // Check if client profile exists
      const existingProfile = await this.prisma.clientProfile.findUnique({
        where: { client_id: client.id },
      });

      console.log(
        'desagrupando variables',
        client_uid,
        currencies,
        main_currency,
        timezone,
        inherits_from_client,
      );
      console.log('profileData => ', profileData);

      let templatesInfo = null;
      // Check if template is provided and is supported for app
      if (profileData.template) {
        templatesInfo = await this.prisma.setting.findMany({
          where: {
            status: true,
          },
          select: {
            templateName: true,
            themes: true,
          },
        });
        const templatesList = templatesInfo.map(
          (setting) => setting.templateName,
        );

        if (!templatesList.includes(profileData.template)) {
          throw new RpcException({
            response: {
              message: `Template ${profileData.template} is not supported.`,
              statusCode: 400,
              fname: 'updateClientProfile',
            },
          });
        }
      }

      // Check if theme is provided and is supported for the template
      if (profileData.theme) {
        if (!templatesInfo) {
          templatesInfo = await this.prisma.setting.findMany({
            where: {
              status: true,
              templateName: client.profile?.template || 'default',
            },
            select: {
              templateName: true,
              themes: true,
            },
          });
        }

        const themesList = templatesInfo.find(
          (setting) => setting.templateName === profileData.template,
        )?.themes;

        if (!themesList || !themesList.includes(profileData.theme)) {
          throw new RpcException({
            response: {
              message: `Theme ${profileData.theme} is not supported for template ${profileData.template}.`,
              statusCode: 400,
              fname: 'updateClientProfile',
            },
          });
        }
      }

      const currenciesMap = await this.prisma.currency.findMany({
        where: {
          uid: {
            in: currencies,
          },
        },
      });

      const currencyIds = currenciesMap.map((currency) => currency.id);

      const existingClientCurrencies =
        await this.prisma.clientCurrency.findMany({
          where: {
            client_id: client.id,
          },
        });

      // Determine which ClientCurrency relationships to create and which to delete
      const existingCurrencyIds = existingClientCurrencies.map(
        (cc) => cc.currency_id,
      );
      const currencyIdsToAdd = currencyIds.filter(
        (id) => !existingCurrencyIds.includes(id),
      );
      const currencyIdsToRemove = existingCurrencyIds.filter(
        (id) => !currencyIds.includes(id),
      );

      let mainCurrency = null;

      if (main_currency) {
        mainCurrency = await this.prisma.currency.findUnique({
          where: { uid: main_currency },
        });
        console.log(`Main currency => `, mainCurrency);
      }

      // Create the new ClientCurrency relationships
      await this.prisma.clientCurrency.createMany({
        data: currencyIdsToAdd.map((currencyId) => ({
          client_id: client.id,
          currency_id: currencyId,
          main: currencyId === mainCurrency?.id,
        })),
      });

      // Find the unique clientCurrency record for update
      const mainClientCurrency = await this.prisma.clientCurrency.findFirst({
        where: {
          client_id: client.id,
          currency_id: mainCurrency?.id,
        },
      });

      if (mainClientCurrency) {
        await this.prisma.clientCurrency.update({
          where: {
            id: mainClientCurrency.id,
          },
          data: {
            main: true,
          },
        });
      }

      // Delete ClientCurrency relationships that are no longer needed
      await this.prisma.clientCurrency.deleteMany({
        where: {
          client_id: client.id,
          currency_id: {
            in: currencyIdsToRemove,
          },
        },
      });

      // Update existing profile
      if (existingProfile) {
        await this.prisma.clientProfile.update({
          where: { client_id: client.id },
          data: profileData,
          include: {
            client: {
              select: {
                name: true,
                status: true,
                timezone: true,
              },
            },
          },
        });
      } else {
        // Create new profile
        await this.prisma.clientProfile.create({
          data: {
            ...profileData,
            client_id: client.id,
          } as ClientProfile,
          include: {
            client: {
              select: {
                name: true,
                status: true,
                timezone: true,
              },
            },
          },
        });
      }

      // Update client timezone
      console.log(`Updating client timezone ...`);
      await this.prisma.client.update({
        where: { id: client.id },
        data: {
          timezone: timezone,
        },
      });

      const updatedClient = await this.prisma.client.findUnique({
        where: { id: client.id },
        include: clientIncludeQuery,
      });

      // Find main currency
      const mainCurrRegister = await this.prisma.clientCurrency.findFirst({
        where: {
          client_id: client.id,
          main: true,
        },
        include: {
          currency: {
            select: {
              uid: true,
              name: true,
              prefix: true,
            },
          },
        },
      });

      const { profile, clientCurrencies, ...rclient } = updatedClient;
      const { id, ...finalClient } = rclient;
      console.log(id);

      const response = {
        client: finalClient,
        profile: {
          ...profile,
          main_currency: mainCurrRegister?.currency || null,
        },
        currencies: clientCurrencies.map((cc) => cc.currency),
      };

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'update client profile',
        details: JSON.stringify(response),
        observations: 'Updating a client profile',
        model_type: 'Client',
        model_id: client.id,
      });

      return response;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => updateClientProfile');
    }
  }

  /**
   * Return the client users list information
   *
   * @param clientUid: string The client uid
   * @returns The users list
   */
  async getClientUsersList(clientUid: string): Promise<Array<any> | null> {
    try {
      console.log(`Client Uid`, clientUid);

      // First search for client
      const client = await this.prisma.client.findUnique({
        where: { uid: clientUid },
      });

      if (!client) {
        throw new NotFoundException(`Client with ID ${clientUid} not found.`);
      }

      // Now search the client users
      const response = await this.prisma.clientUser.findMany({
        where: { client_id: client.id },
        select: {
          uid: true,
          username: true,
          email: true,
          token: true,
          status: true,
          currency_id: false,
        },
      });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: 'obtain client users list',
        details: JSON.stringify(response),
        observations: 'Obtaining a client users',
        model_type: 'Client',
        model_id: client.id,
      });

      return response;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => getClientUsersList');
    }
  }

  /**
   * Authenticate a client user
   *
   * @param authData: AuthenticateUserDto The authentication data
   */
  async authenticateClientUser(
    authData: AuthenticateUserDto,
  ): Promise<ISessionToken> {
    try {
      console.log(`authData`, authData);

      // Look for client and validate link into profile
      const client = await this.prisma.client.findUnique({
        where: {
          uid: authData.client_uid,
          status: true,
        },
        include: { profile: true },
      });

      if (!client || !client.profile?.validate_link) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `authenticate a client's user`,
          details: `Client not found or inactive or validation URL not configured.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message:
              'Client not found or inactive or validation URL not configured',
            statusCode: 404,
            fname: 'authenticateClientUser',
          },
        });
      }

      console.log(`Client Info => `, client);

      // Call client's validation URL
      const response = await axios.post<IAuthResponse>(
        client.profile.validate_link,
        {
          token: authData.token,
        },
      );

      if (!response.data.success) {
        throw new UnauthorizedException(
          response.data.error || 'Authentication failed',
        );
      }

      console.log(`Response Data => `, response.data);

      // We must check if the user exists on the ClientUser table
      let clientUser = await this.prisma.clientUser.findFirst({
        where: {
          client_id: client.id,
          email: response.data.user.email,
        },
      });

      // If not exists, create a new user
      if (!clientUser) {
        // Search for currency
        let currency = await this.prisma.currency.findUnique({
          where: { prefix: response.data.user.wallet.currency },
        });

        // If not exists, then register the currency
        if (!currency) {
          currency = await this.prisma.currency.create({
            data: {
              name: response.data.user.wallet.currency,
              prefix: response.data.user.wallet.currency,
            },
          });
        }

        clientUser = await this.prisma.clientUser.create({
          data: {
            client: { connect: { id: client.id } },
            currency: { connect: { id: currency.id } },
            email: response.data.user.email,
            username: response.data.user.name,
            token: authData.token, // The same user token
          },
        });

        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `register a client's user`,
          details: JSON.stringify(clientUser),
          observations: `Registering a client's user`,
          model_type: 'ClientUser',
          model_id: clientUser.id,
        });
      }

      console.log(`Client User Info => `, clientUser);

      // Generate session token
      const token = generateUniqueToken(32);
      const expires_at = moment().add(3, 'hours').toDate();

      // Save session token
      const session = await this.prisma.clientUserSession.create({
        data: {
          token,
          expires_at,
          client: { connect: { id: client.id } },
          clientUser: { connect: { id: clientUser.id } },
        },
        include: {
          clientUser: {
            include: {
              currency: {
                select: {
                  uid: true,
                  name: true,
                  prefix: true,
                },
              },
            },
          },
          client: {
            include: {
              profile: true,
            },
          },
        },
      });

      console.log(`Session Info => `, session);

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: `authenticate a client's user`,
        details: JSON.stringify(session),
        observations: `Authenticating a client's user`,
        model_type: 'ClientUserSession',
        model_id: session.id,
      });

      return {
        token: session.token,
        expires_at: session.expires_at,
        expires_in: helpers.remainingTime(session.expires_at),
        user: {
          username: session.clientUser.username,
          email: session.clientUser.email,
          template: session.client.profile?.template,
          currency: session.clientUser.currency,
          timezone: session.client.timezone,
          formatOdd: session.client.profile?.achievement_format,
          // usertype: session.clientUser.usertype ?? 'usertype',
          // lang: session.client.profile.lang ?? 'es_ES',
          // theme: session.clientUser.theme ?? 'usertype',
          client_uid: session.client.uid,
        },
      };
    } catch (error) {
      this.manageLocalError(error, 'Client Service => authenticateClientUser');
    }
  }

  /**
   * Validate a client user session token
   *
   * @param token: string The session token
   */
  async validateClientUserToken(token: string): Promise<ISessionToken | null> {
    try {
      console.log(`Validating client user token`);

      const session = await this.prisma.clientUserSession.findFirst({
        where: {
          token,
          expires_at: {
            gt: new Date(),
          },
        },
        include: {
          clientUser: {
            include: {
              currency: {
                select: {
                  uid: true,
                  name: true,
                  prefix: true,
                },
              },
            },
          },
          client: {
            include: {
              profile: true,
            },
          },
        },
      });

      if (!session) {
        return null;
      }

      console.log(`Session Info => `, session);

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: `validate a client's user session`,
        details: JSON.stringify(session),
        observations: `Validating a client's user session`,
        model_type: 'ClientUserSession',
        model_id: session.id,
      });

      return {
        token: session.token,
        expires_at: session.expires_at,
        expires_in: helpers.remainingTime(session.expires_at),
        user: {
          username: session.clientUser.username,
          email: session.clientUser.email,
          type: session.clientUser.type,
          token: session.clientUser.token,
          currency: session.clientUser.currency,
          timezone: session.client.timezone,
          formatOdd: session.client.profile?.achievement_format,
          template: session.client.profile?.template,
          theme: session.client.profile?.theme ?? 'theme',
          client_type: session.client.profile?.type ?? 'clientType',
          client_uid: session.client.uid,
          // lang: session.client.profile?.lang ?? 'es_ES',
        },
      };
    } catch (error) {
      this.manageLocalError(error, 'Client Service => validateClientUserToken');
    }
  }

  /**
   * Invalidate a client user session token
   *
   * @param token: string The session token
   */
  async invalidateClientUserToken(token: string): Promise<any | null> {
    try {
      const session = await this.prisma.clientUserSession.findFirst({
        where: {
          token,
          expires_at: {
            gt: new Date(),
          },
        },
      });

      if (!session) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `destroy a client's user session`,
          details: `User session not found.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message: 'User session not found',
            statusCode: 404,
            fname: 'invalidateClientUserToken',
          },
        });
      }

      const sessionDelete = await this.prisma.clientUserSession.delete({
        where: {
          id: session.id,
        },
      });

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: `destroy a client's user session`,
        details: JSON.stringify(sessionDelete),
        observations: `Destroying a client's user session`,
        model_type: 'ClientUserSession',
        model_id: sessionDelete.id,
      });

      return sessionDelete;
    } catch (error) {
      this.manageLocalError(
        error,
        'Client Service => invalidateClientUserToken',
      );
    }
  }

  /**
   * Read a wallet balance of an client user
   *
   * @param data: AuthenticateUserDto The client_uuid and user token
   */
  async readUserClientWalletBalance(
    data: AuthenticateUserDto,
  ): Promise<any | null> {
    try {
      console.log(`Client Service => readUserClientWalletBalance`, data);

      /**
       * We must search for the client,
       * then the user related to it,
       * then see if the client has the url configured to obtain the information of a users's wallet
       * and then make the call to that endpoint
       */

      // Look for client and validate link into profile
      const client = await this.prisma.client.findUnique({
        where: {
          uid: data.client_uid,
          status: true,
        },
        include: { profile: true },
      });

      if (!client || !client.profile?.balance_link) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `obtain a client's user wallet`,
          details: `Client not found or inactive or balance URL not configured.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message:
              'Client not found or inactive or balance URL not configured',
            statusCode: 404,
            fname: 'readUserClientWalletBalance',
          },
        });
      }

      // Look for the client user
      const clientUser = await this.prisma.clientUser.findFirst({
        where: {
          client_id: client.id,
          token: data.token,
        },
      });

      if (!clientUser) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `obtain a client's user wallet`,
          details:
            'User with specified token not found for client ' + client.name,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message:
              'User with specified token not found for client ' + client.name,
            statusCode: 404,
            fname: 'readUserClientWalletBalance',
          },
        });
      }

      // Now, make the request to client balance_link
      console.log(
        `Requesting client balance link => `,
        client.profile.balance_link,
      );

      const response = await axios.post<IAuthResponse>(
        client.profile.balance_link,
        {
          token: clientUser.token,
        },
      );

      if (!response.data.success) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `obtain a client's user wallet`,
          details: 'Something went wrong accessing client balance link!',
          observations: 'error',
          model_type: 'ClientUser',
          model_id: clientUser.id,
        });

        throw new UnauthorizedException(
          response.data.error ||
            'Something went wrong accessing client balance link!',
        );
      }

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: `obtain a client's user wallet`,
        details: JSON.stringify(response.data.user.wallet),
        observations: `Obtaining a client's user wallet balance`,
        model_type: 'ClientUser',
        model_id: clientUser.id,
      });

      return response.data.user.wallet;
    } catch (error) {
      this.manageLocalError(
        error,
        'Client Service => readUserClientWalletBalance',
      );
    }
  }

  /**
   * Increase a wallet balance of an client user
   *
   * @param data: OperateUserWalletDto The client_uuid and user token and amount to increase user wallet balance
   */
  async creditUserClientWalletBalance(
    data: OperateUserWalletDto,
  ): Promise<any | null> {
    try {
      /**
       * We must search for the client,
       * then the user related to it,
       * then see if the client has the url configured to credit a users's wallet balance
       * and then make the call to that endpoint
       */

      // Look for client and validate credit link into profile
      const client = await this.prisma.client.findUnique({
        where: {
          uid: data.client_uid,
          status: true,
        },
        include: { profile: true },
      });

      if (!client || !client.profile?.credit_link) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `credit client's user wallet`,
          details: `Client not found or inactive or credit URL not configured.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message:
              'Client not found or inactive or credit URL not configured',
            statusCode: 404,
            fname: 'creditUserClientWalletBalance',
          },
        });
      }

      // Look for the client user
      const clientUser = await this.prisma.clientUser.findFirst({
        where: {
          client_id: client.id,
          token: data.token,
        },
      });

      if (!clientUser) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `credit client's user wallet`,
          details:
            'User with specified token not found for client ' + client.name,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message:
              'User with specified token not found for client ' + client.name,
            statusCode: 404,
            fname: 'creditUserClientWalletBalance',
          },
        });
      }

      // Now, make the request to client credit_link
      const response = await axios.post<IAuthResponse>(
        client.profile.credit_link,
        {
          token: clientUser.token,
          amount: data.amount,
        },
      );

      if (!response.data.success) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `credit client's user wallet`,
          details: 'Something went wrong accessing client balance link!',
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new UnauthorizedException(
          response.data.error ||
            'Something went wrong accessing client balance link!',
        );
      }

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: `credit client's user wallet`,
        details: JSON.stringify({
          amount: data.amount,
          wallet: response.data.user.wallet,
        }),
        observations: `Accrediting a client's user wallet balance`,
        model_type: 'ClientUser',
        model_id: clientUser.id,
      });

      return response.data.user.wallet;
    } catch (error) {
      this.manageLocalError(
        error,
        'Client Service => creditUserClientWalletBalance',
      );
    }
  }

  /**
   * Decrease a wallet balance of an client user
   *
   * @param data: OperateUserWalletDto The client_uuid and user token and amount to decrease user wallet balance
   */
  async debitUserClientWalletBalance(
    data: OperateUserWalletDto,
  ): Promise<any | null> {
    try {
      /**
       * We must search for the client,
       * then the user related to it,
       * then see if the client has the url configured to debit a users's wallet balance
       * and then make the call to that endpoint
       */

      // Look for client and validate debit link into profile
      const client = await this.prisma.client.findUnique({
        where: {
          uid: data.client_uid,
          status: true,
        },
        include: { profile: true },
      });

      if (!client || !client.profile?.debit_link) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `debit client's user wallet`,
          details: `Client not found or inactive or debit URL not configured.`,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message: 'Client not found or inactive or debit URL not configured',
            statusCode: 404,
            fname: 'debitUserClientWalletBalance',
          },
        });
      }

      // Look for the client user
      const clientUser = await this.prisma.clientUser.findFirst({
        where: {
          client_id: client.id,
          token: data.token,
        },
      });

      if (!clientUser) {
        // Register the operation
        this.historicalNatsService.registrar({
          operation_type: `debit client's user wallet`,
          details:
            'User with specified token not found for client ' + client.name,
          observations: 'error',
          model_type: 'Client',
          model_id: null,
        });

        throw new RpcException({
          response: {
            message:
              'User with specified token not found for client ' + client.name,
            statusCode: 404,
            fname: 'debitUserClientWalletBalance',
          },
        });
      }

      // Now, make the request to client credit_link
      const response = await axios.post<IAuthResponse>(
        client.profile.debit_link,
        {
          token: clientUser.token,
          amount: data.amount,
        },
      );

      console.log(`response => `, response.data);

      if (!response.data.success) {
        if (
          response.data.error &&
          response.data.error == `Insufficient funds`
        ) {
          // Register the operation
          this.historicalNatsService.registrar({
            operation_type: `debit client's user wallet`,
            details: `The user's balance is not sufficient to perform the debit transaction.`,
            observations: 'error',
            model_type: 'Client',
            model_id: null,
          });

          throw new RpcException({
            response: {
              message: `The user's balance is not sufficient to perform the debit transaction.`,
              statusCode: 422,
              fname: 'debitUserClientWalletBalance',
            },
          });
        } else {
          // Register the operation
          this.historicalNatsService.registrar({
            operation_type: `debit client's user wallet`,
            details: `Something went wrong accessing client balance link!.`,
            observations: 'error',
            model_type: 'Client',
            model_id: null,
          });

          throw new UnauthorizedException(
            response.data.error ||
              'Something went wrong accessing client balance link!',
          );
        }
      }

      // Register the operation
      this.historicalNatsService.registrar({
        operation_type: `debit client's user wallet`,
        details: JSON.stringify({
          amount: data.amount,
          wallet: response.data.user.wallet,
        }),
        observations: `Debiting a client's user wallet balance`,
        model_type: 'ClientUser',
        model_id: clientUser.id,
      });

      return response.data.user.wallet;
    } catch (error) {
      this.manageLocalError(
        error,
        'Client Service => debitUserClientWalletBalance',
      );
    }
  }

  /**
   * Clean the client users table data on database
   */
  async cleanClientUsersTable(): Promise<any | null> {
    try {
      // 1. Remove users bets
      await this.prisma.bet.deleteMany({
        where: {
          id: {
            gt: 0,
          },
        },
      });
      // 2. Remove users temporary bets
      await this.prisma.temporaryBet.deleteMany({
        where: {
          id: {
            gt: 0,
          },
        },
      });
      // 3. Remove client user sessions
      await this.prisma.clientUserSession.deleteMany({
        where: {
          id: {
            gt: 0,
          },
        },
      });
      // 4. Remove client users
      await this.prisma.clientUser.deleteMany({
        where: {
          id: {
            gt: 0,
          },
        },
      });
      return true;
    } catch (error) {
      this.manageLocalError(error, 'Client Service => cleanClientUsersTable');
    }
  }
}
