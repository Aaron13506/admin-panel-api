import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { LeagueService } from './league.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { LeagueFilter } from './interfaces/leagueDto';
import { CreateLeagueDto } from './dto/createLeagueDto';
import { UpdateLeagueDto } from './dto/updateLeagueDto';
import {
  CreateLeaguesGroupDto,
  putPromotedLeaguesByClientDto,
  updateLeaguesGroupDto,
} from './dto/createConfigLeagueByClient';
import { firstValueFrom } from 'rxjs';
import { ClientsGatewayService } from 'apps/gateway/src/clients/clients.service';

@ApiTags('Leagues')
@Controller('v1/leagues')
export class LeagueController {
  constructor(
    private readonly leagueService: LeagueService,
    private readonly clientsService: ClientsGatewayService,
  ) {}

  @Get('')
  @ApiOperation({
    summary: 'Obtain a list of sports paginated and filtered',
  })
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
    description: 'For filter league by name',
  })
  @ApiQuery({
    name: 'uid',
    required: false,
    description: 'For filter league by id',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'League list',
    content: {
      'application/json': {
        examples: {
          'Leagues list response': {
            value: {
              statusCode: 200,
              data: {
                list: [
                  {
                    _id: 'yj8t6pdv4450esdu1j2k7rev',
                    name: 'Euroliga',
                  },
                  {
                    _id: 'kd5k0yq8v7hulqukp4zutuyx',
                    name: 'MLB',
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
    },
  })
  getList(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
    @Query('name') name?: string,
    @Query('uid') uid?: string,
  ) {
    const filters: LeagueFilter = {};

    filters.page = parseInt(page as any);
    filters.pageSize = parseInt(pageSize as any);

    if (name) {
      filters.name = name;
    }

    if (uid) {
      filters.uid = uid;
    }

    return this.leagueService.findAllLeagues(filters);
  }

  @ApiOperation({
    summary: 'Create a League',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'League,',
    content: {
      'application/json': {
        examples: {
          'Create league response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                name: 'Name',
                country: 'h0x8a21kbrws6dgakr1kiz32',
                sport: 'hfec4e1uxb9gxi304k4axzun',
                ref: {
                  betConnections: '52426',
                },
                _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                _v: 0,
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 409 },
            message: {
              type: 'string',
              example: ['Name Already Exist'],
            },
            error: {
              type: 'string',
              example: ['CONFLICT'],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 400 },
            message: {
              type: 'string',
              example: ['Country Not Found', 'Sport Not Found'],
            },
            error: {
              type: 'string',
              example: ['Not Found'],
            },
          },
        },
      },
    },
  })
  @Post()
  create(@Body() body: CreateLeagueDto) {
    return this.leagueService.createLeague(body);
  }

  @ApiOperation({
    summary: 'Update one League',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'League,',
    content: {
      'application/json': {
        examples: {
          'Create league response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                name: 'Name',
                country: 'h0x8a21kbrws6dgakr1kiz32',
                sport: 'hfec4e1uxb9gxi304k4axzun',
                ref: {
                  betConnections: '52426',
                },
                _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                _v: 0,
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 400 },
            message: {
              type: 'string',
              example: [
                'Country Not Found',
                'Sport Not Found',
                'League Not Found',
              ],
            },
            error: {
              type: 'string',
              example: ['Not Found'],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 409 },
            message: {
              type: 'string',
              example: ['Name Already Exist'],
            },
            error: {
              type: 'string',
              example: ['CONFLICT'],
            },
          },
        },
      },
    },
  })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTeamDto: UpdateLeagueDto) {
    return this.leagueService.updateLeague(id, updateTeamDto);
  }

  /*   @ApiOperation({
    summary: 'Create a League',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'League,',
    content: {
      'application/json': {
        examples: {
          'Create league response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                name: 'Name',
                country: 'h0x8a21kbrws6dgakr1kiz32',
                sport: 'hfec4e1uxb9gxi304k4axzun',
                ref: {
                  betConnections: '52426',
                },
                _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                _v: 0,
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 409 },
            message: {
              type: 'string',
              example: ['Name Already Exist'],
            },
            error: {
              type: 'string',
              example: ['CONFLICT'],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 400 },
            message: {
              type: 'string',
              example: ['Country Not Found', 'Sport Not Found'],
            },
            error: {
              type: 'string',
              example: ['Not Found'],
            },
          },
        },
      },
    },
  }) */
  @Post('create/group/by/client/:idClient')
  createLeagueGroupByClient(
    @Body() body: CreateLeaguesGroupDto,
    @Param('idClient') idClient: string,
  ) {
    return this.leagueService.createGroupOfLeaguesForClient(body, idClient);
  }

  @Get('config/by/client/')
  @ApiBearerAuth()
  async findOneLeagueGroupByClient(@Req() request: Request) {
    const token = (request.headers as any).authorization;
    console.log(`Token => `, token);

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }
    const sessionInfo = await firstValueFrom(
      this.clientsService.validateClientUserToken(token.replace('Bearer ', '')),
    );

    if (!sessionInfo) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return this.leagueService.findOneLeagueConfigByClient(
      sessionInfo.user.client_uid,
    );
  }

  @Get('groups/by/client/:clientUid')
  async findLeaguesGroupForClient(@Param('clientUid') clientUid: string) {
    return this.leagueService.findOneLeagueConfigByClient(clientUid);
  }

  @Patch('update/group/by/client/:idClient')
  updateLeagueGroupByClient(
    @Body() body: updateLeaguesGroupDto,
    @Param('idClient') idClient: string,
  ) {
    return this.leagueService.updateConfigLeagueForClient(body, idClient);
  }

  @Patch('update/promoted/by/client/:idClient')
  updatePromotedLeaguesByClient(
    @Body() body: putPromotedLeaguesByClientDto,
    @Param('idClient') idClient: string,
  ) {
    return this.leagueService.leaguesPromotedForClient(idClient, body);
  }

  @Patch('remove/promoted/by/client/:idClient')
  removePromotedLeaguesByClient(
    @Body() body: putPromotedLeaguesByClientDto,
    @Param('idClient') idClient: string,
  ) {
    return this.leagueService.removeFromPromotedLeaguesByClient(body, idClient);
  }

  @Delete('/config/league/by/client/:idClient')
  deleteLeagueGroupByClient(@Param('idClient') idClient: string) {
    return this.leagueService.deleteLeagueConfigByClient(idClient);
  }
}
