/**
 * Controller for separate the clients logic
 */

import {
  Body,
  Controller,
  Get,
  Post,
  Headers,
  UnauthorizedException,
  HttpStatus,
  Res,
  Req,
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ClientsGatewayService } from './clients.service';
import { AuthenticateUserDto } from 'apps/clients/src/interfaces/auth';
import {
  ApiBearerAuth,
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { OperateUserWalletDto } from 'apps/clients/src/entities/user.wallet.op.dto';
import { isUUID } from 'class-validator';

@ApiTags('Actions to Clients')
@Controller('v1/clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsGatewayService) {}

  /**
   * Authenticate a client user into platform
   *
   * @param clientUid The client uid
   * @param token The user token
   *
   * @returns The response
   */
  @Post('auth/in')
  @ApiOperation({
    summary:
      'Generate a token session for a user to browse our platform for 3 hours',
  })
  @ApiHeader({
    name: 'x-client-id',
    description:
      'The universally unique identifier (uuid) of the client to which the user belongs',
  })
  @ApiBody({
    type: String,
    description: 'The token of the user to authenticate',
    examples: {
      'Example data for authenticate user client': {
        value: {
          token: '2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The user session information',
    content: {
      'application/json': {
        examples: {
          'Session response': {
            value: {
              statusCode: HttpStatus.CREATED,
              data: {
                data: {
                  token: '09f37bb009d54beb84e1223acf7c3e1b',
                  expires_at: '2025-03-10T16:47:35.369Z',
                  expires_in: '1 hour, 10 minutes and 36 seconds',
                  user: {
                    username: 'Fake User # 1',
                    email: 'fake.user1@example.com',
                    template: 'templateName',
                    currency: {
                      uid: 'bcae23e8-8f7e-4fd8-912f-ddc8e9616b43',
                      name: 'DOLLAR',
                      prefix: 'USD',
                    },
                    timezone: 'EST',
                    formatOdd: 'DECIMAL',
                    usertype: 'usertype',
                    lang: 'es_ES',
                    theme: 'themeName',
                    client_uid: '99f817be-8d0e-4b07-aaf0-e40a60baacb6',
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Client not found or client inactive or client profile not found',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: 404,
              data: {
                message:
                  'Client not found or inactive or validation URL not configured.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  async authenticateClientUser(
    @Headers('x-client-id') clientUid: string,
    @Body()
    request: {
      token: string;
    },
  ) {
    try {
      if (!clientUid) {
        throw new UnauthorizedException('Client ID is required in headers');
      }
      if (!isUUID(clientUid)) {
        throw new UnprocessableEntityException(
          'Client ID must be a valid UUID',
        );
      }

      const authData = new AuthenticateUserDto();
      authData.token = request.token;
      authData.client_uid = clientUid;

      const response = await firstValueFrom(
        this.clientsService.clientsAuthenticateUser(authData),
      );

      if (!response) {
        throw new UnauthorizedException(
          `Authentication failed for user ${request.token}`,
        );
      }

      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Validate a session token
   *
   * @param token Session token
   * @returns Validation result
   */
  @Get('auth/validate')
  @ApiOperation({ summary: 'Validate a client user session' })
  @ApiBearerAuth()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The user session information',
    content: {
      'application/json': {
        examples: {
          'Session response': {
            value: {
              statusCode: HttpStatus.OK,
              data: {
                token: '09f37bb009d54beb84e1223acf7c3e1b',
                expires_at: '2025-03-10T16:47:35.369Z',
                expires_in: '1 hour, 10 minutes and 36 seconds',
                user: {
                  username: 'Fake User # 1',
                  email: 'fake.user1@example.com',
                  template: 'templateName',
                  currency: {
                    uid: 'bcae23e8-8f7e-4fd8-912f-ddc8e9616b43',
                    name: 'DOLLAR',
                    prefix: 'USD',
                  },
                  timezone: 'EST',
                  formatOdd: 'DECIMAL',
                  client_type: 'Online',
                  lang: 'es_ES',
                  theme: 'themeName',
                  client_uid: '99f817be-8d0e-4b07-aaf0-e40a60baacb6',
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Expired token',
    content: {
      'application/json': {
        examples: {
          'Expired token response': {
            value: {
              statusCode: HttpStatus.UNAUTHORIZED,
              data: {
                message: 'Invalid or expired token.',
                error: 'Unauthorized',
              },
            },
          },
        },
      },
    },
  })
  async validateToken(@Req() request: Request) {
    try {
      const token = (request.headers as any).authorization;
      console.log(`Token => `, token);

      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      const sessionInfo = await firstValueFrom(
        this.clientsService.validateClientUserToken(
          token.replace('Bearer ', ''),
        ),
      );

      if (!sessionInfo) {
        throw new UnauthorizedException('Invalid or expired token');
      }

      return sessionInfo;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Destroy a session token, invalidating it for a user session
   *
   * @param token Session token
   * @returns The response
   */
  @Post('auth/invalidate')
  @ApiOperation({
    summary: 'Destroy a session token, invalidating it for a user session',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The user session was destroyed',
    content: {
      'application/json': {},
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Not found session',
    content: {
      'application/json': {
        examples: {
          'Not found user session response': {
            value: {
              statusCode: HttpStatus.NOT_FOUND,
              data: {
                message: 'User session not found.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Validate a token in header',
    content: {
      'application/json': {
        examples: {
          'No token response': {
            value: {
              statusCode: HttpStatus.UNAUTHORIZED,
              data: {
                message: 'No token provided.',
                error: 'Unauthorized',
              },
            },
          },
        },
      },
    },
  })
  async deactivateToken(@Req() request: Request, @Res() res: Response) {
    try {
      const token = (request.headers as any).authorization;

      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      const sessionInfo = await firstValueFrom(
        this.clientsService.invalidateClientUserToken(
          token.replace('Bearer ', ''),
        ),
      );

      console.log(`Session info `, sessionInfo);
      return res.status(HttpStatus.NO_CONTENT).send();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Read a wallet balance of a client user
   */
  @Post(`wallet/balance`)
  @ApiOperation({ summary: 'Read a wallet balance of a client user' })
  @ApiHeader({
    name: 'x-client-id',
    description:
      'The universally unique identifier (uuid) of the client to which the user belongs',
  })
  @ApiBody({
    type: String,
    description: 'The token of the user whose wallet will be accessed',
    examples: {
      'Example data': {
        value: {
          token: '2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Client id is required',
    content: {
      'application/json': {
        examples: {
          'Client unauthorized response': {
            value: {
              statusCode: HttpStatus.UNAUTHORIZED,
              data: {
                message: 'Client ID is required in headers.',
                error: 'Unauthorized',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Token is required',
    content: {
      'application/json': {
        examples: {
          'Token required response': {
            value: {
              statusCode: HttpStatus.BAD_REQUEST,
              data: {
                message: 'User Token is required in body request.',
                error: 'Bad Request',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Client not found or client inactive or balance link not found',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: HttpStatus.NOT_FOUND,
              data: {
                message:
                  'User with specified token not found for client Nuevo cliente desde swagger.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The user wallet information',
    content: {
      'application/json': {
        examples: {
          'Wallet response': {
            value: {
              statusCode: HttpStatus.OK,
              data: {
                balance: 1000,
                currency: 'USD',
              },
            },
          },
        },
      },
    },
  })
  async readUserClientWalletBalance(
    @Headers('x-client-id') clientUid: string,
    @Body()
    request: {
      token: string;
    },
    @Res() res: Response,
  ) {
    try {
      // The client ID is required
      if (!clientUid) {
        throw new UnauthorizedException('Client ID is required in headers');
      }

      if (!isUUID(clientUid)) {
        throw new UnprocessableEntityException(
          'Client ID must be a valid UUID',
        );
      }

      // The user token is required
      if (!request.token) {
        throw new BadRequestException('User Token is required in body request');
      }

      // The needed information
      const data: AuthenticateUserDto = {
        token: request.token,
        client_uid: clientUid,
      };

      const response = await firstValueFrom(
        this.clientsService.readUserClientWalletBalance(data),
      );

      return res.status(HttpStatus.OK).json(response).send();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Make a credit over a wallet balance of a client user
   */
  @Post(`wallet/credit`)
  @ApiOperation({
    summary: 'Make a credit over a wallet balance of a client user',
  })
  @ApiHeader({
    name: 'x-client-id',
    description:
      'The universally unique identifier (uuid) of the client to which the user belongs',
  })
  @ApiBody({
    type: OperateUserWalletDto,
    description:
      'The token of the user whose wallet will be accessed and the amount to increase his wallet balance',
    examples: {
      'Example data': {
        value: {
          token: '2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7',
          amount: 5,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Client id is required',
    content: {
      'application/json': {
        examples: {
          'Client unauthorized response': {
            value: {
              statusCode: HttpStatus.UNAUTHORIZED,
              data: {
                message: 'Client ID is required in headers.',
                error: 'Unauthorized',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNPROCESSABLE_ENTITY,
    description: 'Validation errors',
    content: {
      'application/json': {
        examples: {
          'Validation response': {
            value: {
              statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
              data: {
                message:
                  'You must specify the user token and the amount to be increase to his wallet balance.',
                error: 'Unprocessable Entity',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found or inactive or credit URL not configured',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: HttpStatus.NOT_FOUND,
              data: {
                message:
                  'Client not found or inactive or credit URL not configured.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client User not found',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: HttpStatus.NOT_FOUND,
              data: {
                message:
                  'User with specified token not found for client Client Demo.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The user wallet information',
    content: {
      'application/json': {
        examples: {
          'Wallet response': {
            value: {
              statusCode: HttpStatus.OK,
              data: {
                balance: 1000,
                currency: 'USD',
              },
            },
          },
        },
      },
    },
  })
  async creditUserClientWalletBalance(
    @Headers('x-client-id') clientUid: string,
    @Body()
    request: OperateUserWalletDto,
    @Res() res: Response,
  ) {
    try {
      // The client ID is required
      if (!clientUid) {
        throw new UnauthorizedException('Client ID is required in headers');
      }

      if (!isUUID(clientUid)) {
        throw new UnprocessableEntityException(
          'Client ID must be a valid UUID',
        );
      }

      // The user token and amount are required
      if (!request.token || !request.amount) {
        throw new UnprocessableEntityException(
          'You must specify the user token and the amount to be increase to his wallet balance',
        );
      }

      // The needed data
      const data: OperateUserWalletDto = {
        client_uid: clientUid,
        token: request.token,
        amount: request.amount,
      };

      const response = await firstValueFrom(
        this.clientsService.creditUserClientWalletBalance(data),
      );

      return res.status(HttpStatus.OK).json(response).send();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Make a debit over a wallet balance of a client user
   */
  @Post(`wallet/debit`)
  @ApiOperation({
    summary: 'Make a debit over a wallet balance of a client user',
  })
  @ApiHeader({
    name: 'x-client-id',
    description:
      'The universally unique identifier (uuid) of the client to which the user belongs',
  })
  @ApiBody({
    type: OperateUserWalletDto,
    description:
      'The token of the user whose wallet will be accessed and the amount to decrease his wallet balance',
    examples: {
      'Example data': {
        value: {
          token: '2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7',
          amount: 5,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Client id is required',
    content: {
      'application/json': {
        examples: {
          'Client unauthorized response': {
            value: {
              statusCode: HttpStatus.UNAUTHORIZED,
              data: {
                message: 'Client ID is required in headers.',
                error: 'Unauthorized',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNPROCESSABLE_ENTITY,
    description: 'Validation errors',
    content: {
      'application/json': {
        examples: {
          'Validation response': {
            value: {
              statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
              data: {
                message:
                  'You must specify the user token and the amount to be increase to his wallet balance.',
                error: 'Unprocessable Entity',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client not found or inactive or debit URL not configured',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: HttpStatus.NOT_FOUND,
              data: {
                message:
                  'Client not found or inactive or debit URL not configured.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Client User not found',
    content: {
      'application/json': {
        examples: {
          'Client not found response': {
            value: {
              statusCode: HttpStatus.NOT_FOUND,
              data: {
                message:
                  'User with specified token not found for client Client Demo.',
                error: 'Not Found',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNPROCESSABLE_ENTITY,
    description: 'Insufficient funds',
    content: {
      'application/json': {
        examples: {
          'Insufficient funds response': {
            value: {
              statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
              data: {
                message: `The user's balance is not sufficient to perform the debit transaction.`,
                error: 'Unprocessable Entity',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The user wallet information',
    content: {
      'application/json': {
        examples: {
          'Wallet response': {
            value: {
              statusCode: HttpStatus.OK,
              data: {
                balance: 1000,
                currency: 'USD',
              },
            },
          },
        },
      },
    },
  })
  async debitUserClientWalletBalance(
    @Headers('x-client-id') clientUid: string,
    @Body()
    request: OperateUserWalletDto,
    @Res() res: Response,
  ) {
    try {
      // The client ID is required
      if (!clientUid) {
        throw new UnauthorizedException('Client ID is required in headers');
      }

      if (!isUUID(clientUid)) {
        throw new UnprocessableEntityException(
          'Client ID must be a valid UUID',
        );
      }

      // The user token and amount are required
      if (!request.token || !request.amount) {
        throw new UnprocessableEntityException(
          'You must specify the user token and the amount to be decrease to his wallet balance',
        );
      }

      // The needed data
      const data: OperateUserWalletDto = {
        client_uid: clientUid,
        token: request.token,
        amount: request.amount,
      };

      const response = await firstValueFrom(
        this.clientsService.debitUserClientWalletBalance(data),
      );

      return res.status(HttpStatus.OK).json(response).send();
    } catch (error) {
      throw error;
    }
  }
}
