/**
 * Controller BetsController
 *
 * Manage the logic for bets
 *
 * @author rosellpp <rpupopolanco@gmail.com>
 * @copyright 2025 Ing. Rosell Pupo Polanco
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnprocessableEntityException,
} from '@nestjs/common';
import { BetsService } from './bets.service';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { Bet, betStatus } from '@prisma/client';
import { BetsFilter } from './interfaces/bet.filters';
import { PaginatedResult } from 'apps/gateway/common/interfaces/paginate';
import { Session } from 'apps/gateway/common/decorators/session.decorator';
import { ValidateOddPayload } from 'apps/events/src/interfaces/validateOdd';
import { FinishBettingPayload } from 'apps/events/src/interfaces/bettingPayload';
import { RequestWithSession } from 'apps/gateway/common/interfaces/session.interface';

@ApiTags('Bets')
@Controller(`v1/bets`)
export class BetsController {
  constructor(private readonly betsService: BetsService) {}

  /**
   * Obtain a list of bets
   */
  @Get()
  @ApiOperation({
    summary: 'Obtain a list of bets played in app',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'For filter bets by type; single or combo',
    enum: ['single', 'combo'],
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'For filter bets by status; pending, won, lost or cancelled',
    enum: betStatus,
  })
  @ApiQuery({
    name: 'client',
    required: false,
    description: 'For filter bets by client name. E.g 360Sports',
  })
  @ApiQuery({
    name: 'user',
    required: false,
    description: 'For filter bets by user name. E.g Rosellpp',
  })
  @ApiQuery({
    name: 'ticket',
    required: false,
    description: 'For filter bets by ticket id. E.g T-dd0-2068-e1608b',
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
  getBets(
    @Query('type') type?: string,
    @Query('status') status?: betStatus,
    @Query('client') client?: string,
    @Query('user') user?: string,
    @Query('ticket') ticket?: string,
    @Query('page') page: number = 1,
    @Query('take') take: number = 10,
  ): Promise<PaginatedResult<any>> {
    try {
      const filters: BetsFilter = {
        type: type,
        status: status,
        client: client,
        user: user,
        ticket: ticket,
        page: parseInt(page as any),
        take: parseInt(take as any),
      };

      return this.betsService.getBetsList(filters);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtain a bet information by the uid
   */
  @Get(`:uid`)
  @ApiOperation({
    summary: 'Obtain a bet information by the uid',
  })
  @ApiParam({
    name: 'uid',
    required: true,
    type: String,
    example: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
    description: 'The bet universally unique identifier (uuid)',
  })
  getBet(@Param('uid') betUid: string): Promise<Bet> {
    try {
      return this.betsService.getBet(betUid);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Validate if an odd can be added into bet cart
   * The session info must be empty for ticket users (non client users)
   *
   * @return boolean
   * - true if the odd can be added into bet car
   * - false if the odd cannot be added into bet car
   */
  @Post('/validate/odd')
  @ApiOperation({
    summary: 'Validate if an odd can be added into bet cart',
  })
  @ApiBearerAuth()
  @ApiBody({
    type: Object,
    description: 'The information related with an odd',
    examples: {
      'Example data for validate an odd into event': {
        value: {
          oddsIds: ['oddsId1', 'oddsId2'], // string[], 1-single, +1-combo
          amount: 2.5, // The amount to bet
          currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be', // The currency uid to bet
        },
      },
    },
  })
  validateOdd(
    @Session() session: RequestWithSession['clientUserSession'],
    @Body() body: ValidateOddPayload,
  ) {
    const options = {
      maxOdds: session?.client.profile.max_odds || 20,
      client: session?.client,
    };

    return this.betsService.validateOdds(body, options);
  }

  /**
   * Make a bet
   *
   * @params request The data in request
   *
   * @return
   */
  @Post('/betting')
  @ApiOperation({
    summary: 'Finish a bet sending all information about odds and amount',
  })
  @ApiBearerAuth()
  @ApiBody({
    type: Object,
    description: 'The information related with a bet',
    examples: {
      'Example data for make a single bet for agency user': {
        value: {
          type: 'single',
          odds: {
            b6bkw2znjf4tn2wnazjsvvrh: 1,
            jaw15jrk5rzwalf4903lgp0h: 2,
            bstt0voe5che18dtedrn295m: 3,
          },
          currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
        },
      },
      'Example data for make a single bet for ticket user': {
        value: {
          type: 'single',
          odds: {
            b6bkw2znjf4tn2wnazjsvvrh: 1,
            jaw15jrk5rzwalf4903lgp0h: 2,
            bstt0voe5che18dtedrn295m: 3,
          },
          currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
          ticketUsersInfo: {
            ci: '8504256585',
            name: 'Rosell Bet',
            phone: '+5396525654',
          },
        },
      },
      'Example data for make a combo bet for agency user': {
        value: {
          type: 'combo',
          odds: [
            'b6bkw2znjf4tn2wnazjsvvrh',
            'jaw15jrk5rzwalf4903lgp0h',
            'bstt0voe5che18dtedrn295m',
          ],
          qty: 1,
          currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
        },
      },
      'Example data for make a combo bet for ticket user': {
        value: {
          type: 'combo',
          odds: [
            'b6bkw2znjf4tn2wnazjsvvrh',
            'jaw15jrk5rzwalf4903lgp0h',
            'bstt0voe5che18dtedrn295m',
          ],
          qty: 1,
          currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
          ticketUsersInfo: {
            ci: '8504256585',
            name: 'Rosell Bet',
            phone: '+5396525654',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Finishing with single or combo bet',
    content: {
      'application/json': {
        examples: {
          'Single bet': {
            value: {
              statusCode: 200,
              message: 'ok',
              ticketId: 'T-###-###-###',
              data: {
                type: 'single',
                odds: {
                  r8drgyos6mjsn25ti71fl0gk: 1,
                  ml0y4fsfjrpkuukub0jeihaf: 2,
                },
                currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
              },
            },
          },
          'Combo bet': {
            value: {
              statusCode: 200,
              message: 'ok',
              ticketId: 'T-###-###-###',
              data: {
                type: 'combo',
                odds: ['r8drgyos6mjsn25ti71fl0gk', 'ml0y4fsfjrpkuukub0jeihaf'],
                qty: 1,
                currencyUid: '05e1b1ef-7f43-4abc-9cc0-51bb599418be',
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized response',
    content: {
      'application/json': {
        examples: {
          Unauthorized: {
            value: {
              message: 'No token provided',
              error: 'Unauthorized',
              statusCode: 401,
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNPROCESSABLE_ENTITY,
    description: 'Validation responses',
    content: {
      'application/json': {
        examples: {
          'Event not found': {
            value: {
              message:
                'There are no events found, please check the odds IDs: `jaw15jrk5rzwalf4903lgp0h`',
              error: 'Unprocessable Entity',
              statusCode: 422,
            },
          },
          'Same event': {
            value: {
              message:
                'There are more than one odd in same event, please check the odds IDs: ml0y4fsfjrpkuukub0jeihaf, dzo7zpszwpesagmawptk0wch',
              error: 'Unprocessable Entity',
              statusCode: 422,
            },
          },
          'Max odds': {
            value: {
              message:
                'You can only validate up to (X) odds at a time. You provided: (X+2)',
              error: 'Unprocessable Entity',
              statusCode: 422,
            },
          },
          'Odds validation messages': {
            value: {
              message:
                'Invalid odds found: mzzmqgig6cxu47mdy0suge20, cnsr59smcs95qfhtzonjezds',
              errors: [
                {
                  oddId: 'mzzmqgig6cxu47mdy0suge20',
                  eventId: 'oi6rdhiypzd8rmnk8rww5y1b',
                  outcomeName: '12',
                  reason:
                    'Event start date is in the past: 2025-08-25T12:05:00.000Z',
                },
                {
                  oddId: 'cnsr59smcs95qfhtzonjezds',
                  eventId: 'vq0gtgx17i0knz0mg93ryaji',
                  outcomeName: '12',
                  reason:
                    'Event start date is in the past: 2025-08-25T12:30:00.000Z',
                },
              ],
              statusCode: 422,
            },
          },
        },
      },
    },
  })
  async finishBet(
    @Session() session: RequestWithSession['clientUserSession'],
    @Body() body: FinishBettingPayload,
    @Req() req: Request,
  ) {
    const options = {
      maxOdds: session?.client.profile.max_odds || 20,
      clientUserId: session?.client_user_id,
      client: session?.client,
      clientUser: session?.clientUser,
    };

    // Apply different logic for users with session and ticket users
    const isTicketUser = this.betsService.isTicketUserFn(options);
    if (isTicketUser) {
      return this.betsService.createTemporaryBet(body, options, req);
    } else {
      return this.betsService.finishBet(body, options, req);
    }
  }

  /**
   * Obtain a bets for the user in session
   *
   * If user is a ticket user must return all bets generated by this ticket user
   *
   * @return
   */
  @Get('/my/bets')
  @ApiOperation({
    summary: 'Obtain a bets for the user in session',
  })
  @ApiBearerAuth()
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
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized response',
    content: {
      'application/json': {
        examples: {
          Unauthorized: {
            value: {
              message: 'No token provided',
              error: 'Unauthorized',
              statusCode: 401,
            },
          },
        },
      },
    },
  })
  getMyBets(
    @Session() session: RequestWithSession['clientUserSession'],
    @Query('page') page: number = 1,
    @Query('take') take: number = 10,
  ) {
    const params = {
      page,
      take,
    };

    return this.betsService.getMyBets(session.client_user_id, params);
  }

  /**
   * Confirm a temporar y bet maked by a ticket user with no user client session
   *
   * Generate a valid bet confirming by a confirmation_code
   * @return
   */
  @Patch('confirm')
  @ApiOperation({
    summary:
      'Confirm a temporaty bet maked by a ticket user with no user client session',
  })
  @ApiBearerAuth()
  @ApiBody({
    type: Object,
    description: 'The confirmation code related with a temporary bet',
    examples: {
      'Example data for conform a temporary bet': {
        value: {
          confirmationCode: 'TD0WC94P',
        },
      },
    },
  })
  confirmTemporaryBet(
    @Session() session: RequestWithSession['clientUserSession'],
    @Body() body: { confirmationCode: string },
    @Req() req: Request,
  ) {
    // Validate the input data
    if (!body.confirmationCode) {
      throw new UnprocessableEntityException(
        `You must specify the confirmation code for confirm the bet`,
      );
    }

    // The confirmation code is of 8 characters and begun with T
    if (!/^T.{7}$/.test(body.confirmationCode)) {
      throw new UnprocessableEntityException(
        'The confirmation code must be 8 characters and start with T',
      );
    }

    return this.betsService.confirmBet(body.confirmationCode, req, session);
  }

  /**
   * Cancel a bet with security code
   *
   * Cancel a maked bet with a confirmation code
   * @return
   */
  @Delete('cancel')
  @ApiOperation({
    summary:
      'Cancel a confirmed bet with the security code provided when ticket confirm the bet',
  })
  @ApiBearerAuth()
  @ApiBody({
    type: Object,
    description: 'The security code related with a bet',
    examples: {
      'Example data for cancel a bet': {
        value: {
          securityCode: 'HCVRDEDE0D',
        },
      },
    },
  })
  cancelBet(
    @Session() session: RequestWithSession['clientUserSession'],
    @Body() body: { securityCode: string },
    @Req() req: Request,
  ) {
    // Validate the input data
    if (!body.securityCode) {
      throw new UnprocessableEntityException(
        `You must specify the security code for cancel the bet`,
      );
    }

    return req;
  }
}
