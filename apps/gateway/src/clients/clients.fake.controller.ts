/**
 * Controller for simulate the client responses for users authentication flow
 */

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { FakeClientsService } from './clients.fake.service';
import { ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { FakeAuthDto } from './interfaces/auth.fake';

@ApiTags('Fake')
@Controller('v1/fake/')
export class FakeClientsController {
  constructor(private readonly fakeClientsService: FakeClientsService) {}

  /**
   * Simulate a post request to a client url for validate a user
   *
   * @param token The user token
   * @returns The user information or null
   */
  @Post('clients/validate')
  @ApiOperation({
    summary: 'Simulate a post request to a client url for validate a user',
  })
  async validateUser(@Body() body: any): Promise<any> {
    return this.fakeClientsService.validateUser(body);
  }

  /**
   * Simulate a post request to a client url for obtain his wallet ballance
   *
   * @param token The user token
   * @returns The wallet balance or null
   */
  @Post('clients/balance')
  @ApiOperation({
    summary:
      'Simulate a post request to a client url for obtain his wallet ballance',
  })
  async balanceUser(@Body() body: any): Promise<any> {
    return this.fakeClientsService.balanceUser(body);
  }

  /**
   * Simulate a post request to a client url for make a credit to a user wallet
   *
   * @param token The user token
   * @returns If operation was successful or not
   */
  @Post('clients/credit')
  @ApiOperation({
    summary:
      'Simulate a post request to a client url for make a credit to a user wallet',
  })
  async creditUser(@Body() body: any): Promise<any> {
    return this.fakeClientsService.creditUser(body);
  }

  /**
   * Simulate a post request to a client url for make a debit to a user wallet
   *
   * @param token The user token
   * @returns If operation was successful or not
   */
  @Post('clients/debit')
  @ApiOperation({
    summary:
      'Simulate a post request to a client url for make a debit to a user wallet',
  })
  async debitUser(@Body() body: any): Promise<any> {
    return this.fakeClientsService.debitUser(body);
  }

  /**
   * Simulate an external authentication of a client user with api
   */
  @Get('clients/user/auth')
  @ApiOperation({
    summary: 'Simulate an external authentication of a client user with api',
  })
  @ApiQuery({
    name: 'template',
    required: false,
    description:
      'Name of a specific template to search for a client who has it configured',
    example: 'ninecasino',
  })
  async authenticate(@Query('template') template?: string): Promise<object> {
    return this.fakeClientsService.getValidUserClientToken(template);
  }

  /**
   * Improved
   * Simulate an external authentication of a client user with api
   * with more logic like real sports app
   *
   * @see https://github.com/betconnections/sportsbook/wiki/1.1-Autenticaci%C3%B3n-de-Usuarios-en-SportsBook
   */
  @Post('clients/user/auth')
  @ApiOperation({
    summary:
      'Improved functionality for simulate an external authentication of a client user with api',
  })
  @ApiBody({
    type: Object,
    description: 'The information related with a user to authenticate',
    examples: {
      'Example data for authenticate a agency user': {
        value: {
          token: '1qaz-2wsx-3edcvfr4-5tgbnhy6ujmki8',
          type: 'agency',
          template: 'ninecasino',
          name: 'BestOverWorld',
        },
      },
      'Example data for authenticate a ticket user': {
        value: {
          token: '2qaz-1wsx-4edcvfr3-6tgbnhy5ujmki7',
          type: 'ticket',
          template: 'ninecasino',
          name: 'BestOverWorld',
        },
      },
    },
  })
  authenticateV2(@Body() body: FakeAuthDto) {
    return this.fakeClientsService.getValidUserClientTokenV2(body);
  }
}
