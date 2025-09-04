import { Body, Controller, Get, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SportsFilter } from 'apps/events/src/interfaces/sports';
import { TeamService } from './team.service';
import { CreateTeamDto } from './dto/team-create.dto';
import { UpdateTeamDto } from './dto/team-update.dto';

@ApiTags('Teams')
@Controller('v1/teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('')
  @ApiOperation({
    summary: 'Obtain a list of teams paginated and filtered',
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
    description: 'For filter team by id',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'For filter team by name',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The team list',
    content: {
      'application/json': {
        examples: {
          'Sports list response': {
            value: {
              statusCode: 200,
              data: {
                list: [
                  {
                    _id: 'c62cc8f0uefia8g24lbivdtq',
                    name: 'FC Molodechno',
                    country: {
                      id: 'b20fz4s9feaswyx8kwypjbhm',
                      name: 'Bielorrusia',
                    },
                    sport: {
                      id: 'aqvouakx340tmqo781bbkf5y',
                      name: 'Fútbol',
                    },
                    league: {
                      id: 'qptgy8hnccel2unvdn9pz5wj',
                      name: 'Liga Vysshaya',
                    },
                  },
                  {
                    _id: 'n043cb6vao3iugosmvlvc4in',
                    name: 'Pleasanton Rage',
                    country: {
                      id: 'x4dcq6n1l7qz1pv17qcgmp0n',
                      name: 'Estados Unidos',
                    },
                    sport: {
                      id: 'aqvouakx340tmqo781bbkf5y',
                      name: 'Fútbol',
                    },
                    league: {
                      id: 'ygqxti745zyx9abyhoaldmrn',
                      name: 'USL W League',
                    },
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
  getList(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
    @Query('uid') uid?: string[],
    @Query('name') name?: string,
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

    return this.teamService.findAll(filters);
  }

  @ApiOperation({
    summary: 'Create a Team',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Team,',
    content: {
      'application/json': {
        examples: {
          'Create team response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                name: 'Name',
                country: 'h0x8a21kbrws6dgakr1kiz32',
                sports: 'hfec4e1uxb9gxi304k4axzun',
                league: ['yjomlxlaskph59dvzpo6w06d'],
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
              example: [
                'Country Not Found',
                'League Not Found',
                'Sport Not Found',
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
  @Post()
  create(@Body() body: CreateTeamDto) {
    return this.teamService.createTeam(body);
  }

    @ApiOperation({
      summary: 'Update one Team',
    })
    @ApiResponse({
      status: HttpStatus.OK,
      description: 'Team',
      content: {
        'application/json': {
          examples: {
            'Team updated response': {
              value: {
                statusCode: 200,
                message: 'Ok',
                data: {
                  _id: 'a3sl5310i03b30jjtzrbsytz',
                  name: 'Trevisan, Martina',
                  country: 'rm6z2nd755dperp0bgyqy4za',
                  sports: 'hfec4e1uxb9gxi304k4axzun',
                  league: [
                    'z2tlsezcezs4z1sgk5lvp7me'
                  ],
                  ref: {
                    betConnections: "69092"
                  },
                  isDeleted: false,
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
                'League Not Found',
                'Sport Not Found',
                'Team Not Found'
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
                example: ['Name Already Exist', 'Cursor Already Exist'],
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
    update(
      @Param('id') id: string,
      @Body() updateTeamDto: UpdateTeamDto,
    ) {
      return this.teamService.updateTeam(id, updateTeamDto);
    }
}
