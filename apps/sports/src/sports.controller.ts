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
  UnauthorizedException,
} from '@nestjs/common';
import { SportsService } from './sports.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SportsFilter } from 'apps/events/src/interfaces/sports';
import { CreateSportDto } from './dto/createSport.dto';
import { UpdateSportByIdDto } from './dto/updateSport.dto';
import {
  CreateSportConfigByClientDto,
  orderSportConfigDto,
  putPromotedSportConfigDto,
} from './dto/createSportConfigByClient';
import { firstValueFrom } from 'rxjs';
import { ClientsGatewayService } from 'apps/gateway/src/clients/clients.service';

@ApiTags('Sports')
@Controller('v1/sports')
export class SportsController {
  constructor(
    private readonly sportsService: SportsService,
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
    name: 'uid',
    required: false,
    description: 'For filter sports by id',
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
    description: 'The sports list',
    content: {
      'application/json': {
        examples: {
          'Sports list response': {
            value: {
              statusCode: 200,
              data: {
                list: [
                  {
                    _id: 'yj8t6pdv4450esdu1j2k7rev',
                    name: 'Básquet',
                  },
                  {
                    _id: 'kd5k0yq8v7hulqukp4zutuyx',
                    name: 'Béisbol',
                    flag: 'string',
                    translate: {
                      language_code: 'string',
                    },
                    isDeleted: false,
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
    @Query('uid') uid?: string[],
    @Query('name') name?: string,
    @Query('isOnline') isOnline?: boolean,
  ) {
    const filters: SportsFilter = {};

    filters.page = parseInt(page as any);
    filters.pageSize = parseInt(pageSize as any);

    if (uid) {
      filters.uid = uid;
    }

    if (name) {
      filters.name = name;
    }

    if (isOnline) {
      filters.isOnline = isOnline;
    }

    return this.sportsService.findAllSports(filters);
  }
  @Post()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Create a new Sport',
    content: {
      'application/json': {
        examples: {
          response: {
            value: {
              statusCode: 200,
              message: 'ok',
              data: {
                name: 'Paddel',
                cursor: 'String',
                flag: 'String',
                isOnline: true,
                translate: {
                  language_code: 'string',
                },
                _id: 'i7vcd47djx9ql315imil09h2',
                __v: 0,
              },
            },
          },
        },
      },
    },
  })
  createSport(@Body() body: CreateSportDto) {
    return this.sportsService.createSport(body);
  }

  @Patch(':idSport')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Updete a Sport',
    content: {
      'application/json': {
        examples: {
          response: {
            value: {
              statusCode: 200,
              message: 'ok',
              data: {
                cursor: 'Paddel cursor',
                name: 'Paddel',
                flag: 'Paddel flag',
                translate: {
                  language_code: 'string',
                },
                isOnline: true,
                _id: 'i7vcd47djx9ql315imil09h2',
                __v: 0,
              },
            },
          },
        },
      },
    },
  })
  updateSportById(
    @Param('idSport') id: string,
    @Body() body: UpdateSportByIdDto,
  ) {
    return this.sportsService.updateSportById(id, body);
  }

  @Delete(':id')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Delete a Sport',
    content: {
      'application/json': {
        examples: {
          response: {
            value: {
              statusCode: 200,
              message: 'ok',
              data: {
                name: 'Paddel',
                ref: {
                  provider: 'bet-connections',
                  id: '29822',
                  isOnline: false,
                  _id: 'i7vcd47djx9ql315imil09h2',
                  __v: 0,
                  flag: 'Paddel flag',
                  cursor: 'Paddel cursor',
                },
              },
            },
          },
        },
      },
    },
  })
  deleteSport(@Query('idSport') id: string) {
    return this.sportsService.deleteSport(id);
  }

  //--------------------SportConfigByClient Controllers -----------------------------
  @Post('create/config/by/client/:idClient')
  createLeagueGroupByClient(
    @Body() body: CreateSportConfigByClientDto,
    @Param('idClient') idClient: string,
  ) {
    return this.sportsService.createSportConfigByClient(body, idClient);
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

    return this.sportsService.findOneSportConfigByClient(
      sessionInfo.user.client_uid,
    );
  }

  @Patch('update/promoted/by/client/:idClient')
  updatePromotedLeaguesByClient(
    @Body() body: putPromotedSportConfigDto,
    @Param('idClient') idClient: string,
  ) {
    return this.sportsService.putPromotedSportConfigByClient(body, idClient);
  }

  @Patch('remove/promoted/by/client/:idClient')
  removePromotedSportsByClient(
    @Body() body: putPromotedSportConfigDto,
    @Param('idClient') idClient: string,
  ) {
    return this.sportsService.removePromotedSportByClient(body, idClient);
  }

  @Patch('order/by/client/:idClient')
  orderSportsByClient(
    @Body() body: orderSportConfigDto,
    @Param('idClient') idClient: string,
  ) {
    return this.sportsService.orderSportConfigByClient(body, idClient);
  }

  @Delete('config/sport/by/client/:idClient')
  deleteLeagueGroupByClient(@Param('idClient') idClient: string) {
    return this.sportsService.deleteSportConfigByClient(idClient);
  }
}
