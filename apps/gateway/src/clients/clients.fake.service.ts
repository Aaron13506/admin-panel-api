/**
 * Service for simulate the client responses for users authentication flow
 */

import { Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { SqlService } from '@app/sql';
import { ClientProfile } from '@prisma/client';
import { randomBytes } from 'crypto';
import { Config } from 'libs/config.module';
import { FakeAuthDto } from './interfaces/auth.fake';
const config = new Config(); // Load environment variables

@Injectable()
export class FakeClientsService {
  constructor(private readonly prisma: SqlService) {}

  /**
   * Fake private users
   */
  private users: Array<any> = [
    {
      name: 'Fake Agency User',
      token: '1qaz-2wsx-3edcvfr4-5tgbnhy6ujmki8',
      email: 'fake.user1@example.com',
      type: 'agency',
      wallet: {
        balance: 1000,
        currency: 'USD',
      },
    },
    {
      name: 'Fake Ticket User',
      token: '2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7',
      email: 'fake.user2@example.com',
      type: 'ticket',
      wallet: {
        balance: 500,
        currency: 'USD',
      },
    },
  ];

  /**
   * Simulate a client validation for a user token
   *
   * @param token The user token
   * @returns The user information or null
   */
  validateUser(request: { token: string }): any {
    // The client must validate the token and return the user information
    // In this case we just return a fake user information
    console.log('FakeClientsService.validateUser', request.token);

    const user = this.users.find((user) => user.token === request.token);
    if (user) {
      const { token, ...userWithoutToken } = user;
      console.log(token);

      return {
        success: true,
        user: userWithoutToken,
      };
    }

    return null;
  }

  /**
   * Simulate a client response for a user balance
   *
   * @param token The user token
   * @returns The user wallet information or null
   */
  balanceUser(request: { token: string }): any {
    // Must validate the token and return the user wallet information
    // In this case we just return a fake wallet information
    console.log('FakeClientsService.balanceUser', request.token);

    const user = this.validateUser(request);
    if (user) {
      return {
        success: true,
        user: {
          wallet: user.user.wallet,
        },
      };
    }

    return null;
  }

  /**
   * Simulate a client response for a user credit request
   *
   * @param token The user token
   * @returns If operation was successful or not
   */
  creditUser(request: { token: string; amount: number }): any {
    // We must validate the token and make the credit operation
    // In this case we just return a fake success response
    console.log('FakeClientsService.creditUser', request.token, request.amount);

    const user = this.validateUser(request);
    if (user) {
      user.user.wallet.balance += request.amount;
      return {
        success: true,
        user: {
          wallet: user.user.wallet,
        },
      };
    }
    return { success: false };
  }

  /**
   * Simulate a client response for a user debit request
   *
   * @param token The user token
   * @returns If operation was successful or not
   */
  debitUser(request: {
    token: string;
    amount: number;
    reference: string | null;
  }): any {
    // We must validate the token and make the debit operation
    // In this case we just return a fake success response
    console.log('FakeClientsService.debitUser', request.token, request.amount);

    const user = this.validateUser(request);
    if (user) {
      if (user.user.wallet.balance < request.amount) {
        return {
          success: false,
          error: `Insufficient funds`,
        };
      }

      user.user.wallet.balance -= request.amount;
      return {
        success: true,
        user: {
          wallet: user.user.wallet,
        },
      };
    }

    return { success: false };
  }

  /**
   * Simulate an external authentication of a client user with api
   *
   * @param body: any The request data
   * @returns JsonResponse The Json response
   */
  async getValidUserClientToken(template: string): Promise<object> {
    let client = null;
    if (template) {
      // Search for a client with an specific template
      client = await this.prisma.client.findFirst({
        where: {
          profile: {
            template: {
              contains: template,
              mode: 'insensitive',
            },
          },
        },
        orderBy: {
          created_at: 'asc',
        },
        include: {
          profile: {
            select: {
              uid: true,
              validate_link: true,
            },
          },
        },
      });
    }

    // If client not founded, take the client with minor id
    if (!client) {
      client = await this.prisma.client.findFirst({
        orderBy: {
          created_at: 'asc',
        },
        include: {
          profile: {
            select: {
              uid: true,
              validate_link: true,
            },
          },
        },
      });
    }

    if (!client) {
      return {
        statusCode: 404,
        message: 'Not clients registered !',
      };
    }

    // Check if client profile exists
    const existingProfile = await this.prisma.clientProfile.findUnique({
      where: { client_id: client.id },
    });

    const profileData = {
      validate_link: `${config.API_BASE_URL}/v1/fake/clients/validate`,
      balance_link: `${config.API_BASE_URL}/v1/fake/clients/validate`,
      credit_link: `${config.API_BASE_URL}/v1/fake/clients/validate`,
      debit_link: `${config.API_BASE_URL}/v1/fake/clients/validate`,
      achievement_format: 'DECIMAL',
    };

    // Update existing profile
    if (existingProfile) {
      await this.prisma.clientProfile.update({
        where: { client_id: client.id },
        data: {
          validate_link: profileData.validate_link,
        },
      });
    } else {
      // Create new profile
      await this.prisma.clientProfile.create({
        data: {
          ...profileData,
          client_id: client.id,
        } as ClientProfile,
      });
    }

    // Generate session token
    const token = randomBytes(32).toString('hex');
    const expires_at = moment().add(3, 'hours').toDate();

    // Look for or create a client user
    let clientUser = await this.prisma.clientUser.findFirst({
      where: {
        client_id: client.id,
        email: 'fake.user1@example.com',
      },
    });

    if (!clientUser) {
      const currency = await this.prisma.currency.findFirst({
        orderBy: {
          created_at: 'asc',
        },
      });

      if (!currency) {
        await this.prisma.currency.create({
          data: {
            name: 'My fake currency',
            prefix: 'MFC',
          },
        });
      }

      // Create a fake user if it doesn't exist
      clientUser = await this.prisma.clientUser.create({
        data: {
          client_id: client.id,
          email: 'fake.user1@example.com',
          username: 'Fake User #1',
          token: '1qaz-2wsx-3edcvfr4-5tgbnhy6ujmki8',
          currency_id: currency ? currency.id : 1, // Make sure this currency exists in your database
        },
      });
    }

    // Save session token with correct client user
    const session = await this.prisma.clientUserSession.create({
      data: {
        token,
        expires_at,
        client: { connect: { id: client.id } },
        clientUser: { connect: { id: clientUser.id } },
      },
    });

    return {
      statusCode: 200,
      message: 'ok',
      token: session.token,
    };
  }

  async getValidUserClientTokenV2(body: FakeAuthDto): Promise<object> {
    let client = null;
    const template = body?.template;

    if (template) {
      client = await this.prisma.client.findFirst({
        where: {
          name: body.name,
          profile: {
            template: {
              contains: template,
              mode: 'insensitive',
            },
          },
        },
        orderBy: { created_at: 'asc' },
        include: { profile: { select: { uid: true, validate_link: true } } },
      });
    }

    if (!client) {
      if (body.name) {
        client = await this.prisma.client.findFirst({
          where: { name: body.name },
          orderBy: { created_at: 'asc' },
          include: { profile: { select: { uid: true, validate_link: true } } },
        });
      } else {
        client = await this.prisma.client.findFirst({
          orderBy: { created_at: 'asc' },
          include: { profile: { select: { uid: true, validate_link: true } } },
        });
      }
    }

    if (!client) {
      return { statusCode: 404, message: 'Not clients registered !' };
    }

    // Manejar perfil del cliente (igual que antes)
    const existingProfile = await this.prisma.clientProfile.findUnique({
      where: { client_id: client.id },
    });

    const profileData = {
      validate_link: `${config.API_BASE_URL}/v1/fake/clients/validate`,
      balance_link: `${config.API_BASE_URL}/v1/fake/clients/balance`,
      credit_link: `${config.API_BASE_URL}/v1/fake/clients/credit`,
      debit_link: `${config.API_BASE_URL}/v1/fake/clients/debit`,
      achievement_format: 'DECIMAL',
    };

    if (existingProfile) {
      await this.prisma.clientProfile.update({
        where: { client_id: client.id },
        data: { validate_link: profileData.validate_link },
      });
    } else {
      await this.prisma.clientProfile.create({
        data: { ...profileData, client_id: client.id } as ClientProfile,
      });
    }

    // If user type is agency we select the firs user in fake users array
    // If user type is ticket we select the second user in fake users array

    let localUser = null;
    const type = body.type || 'agency';

    if (type == 'agency') {
      localUser = this.users[0];
    } else {
      localUser = this.users[1];
    }

    let clientUser = await this.prisma.clientUser.findFirst({
      where: {
        client_id: client.id,
        token: localUser.token,
        type: localUser.type,
      },
    });

    if (!clientUser) {
      let currency = await this.prisma.currency.findFirst({
        orderBy: { created_at: 'asc' },
      });

      if (!currency) {
        currency = await this.prisma.currency.create({
          data: { name: 'My fake currency', prefix: 'MFC' },
        });
      }

      // Crear usuario fake con datos únicos
      clientUser = await this.prisma.clientUser.create({
        data: {
          client_id: client.id,
          email: localUser.email,
          username: `${client.name} (${body.type})`,
          token: localUser.token,
          type: localUser.type,
          currency_id: currency ? currency.id : 1,
        },
      });
    }

    // Generar sesión
    const token = randomBytes(32).toString('hex');
    const expires_at = moment().add(3, 'hours').toDate();

    const session = await this.prisma.clientUserSession.create({
      data: {
        token,
        expires_at,
        client: { connect: { id: client.id } },
        clientUser: { connect: { id: clientUser.id } },
      },
    });

    return {
      statusCode: 200,
      message: 'ok',
      token: session.token,
      type: body.type,
    };
  }
}
