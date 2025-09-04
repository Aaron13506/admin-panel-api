import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { CreateProviderDto } from './dto/provider-create.dto';
import { FindAllProviderDto } from './dto/provider-find-all';
import { UpdateProviderDto } from './dto/provider-update.dto';
import { ProviderService } from './provider.service';

@Controller('v1/providers')
export class ProvidersController {
  constructor(private readonly providersService: ProviderService) {}

  @ApiOperation({
    summary: 'Obtain a list of providers paginated and filtered',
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
              data: {
                list: [
                  {
                    _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                    name: '360Sport',
                    cursor: 'Cursor',
                    url: 'www.provider.com',
                    isActive: true,
                    upcomingInterval: 30000,
                    inPlayInterval: 30000,
                    teamInterval: 3600000,
                    leagueInterval: 3600000,
                    config: {
                      theme: 'Theme',
                      settings: 'Default Settings',
                    },
                    _v: 0,
                  },
                  {
                    _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                    name: 'BetsApi',
                    cursor: 'Cursor',
                    url: 'www.provider.com',
                    isActive: true,
                    upcomingInterval: 30000,
                    inPlayInterval: 30000,
                    teamInterval: 3600000,
                    leagueInterval: 3600000,
                    config: {
                      theme: 'Theme',
                      settings: 'Default Settings',
                    },
                    _v: 0,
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
  @Get()
  getAll(@Query('take') take: number = 10, @Query('page') page: number = 1) {
    const params: FindAllProviderDto = {};

    params.page = parseInt(page as any);
    params.take = parseInt(take as any);

    return this.providersService.findAll(params);
  }

  @ApiOperation({
    summary: 'Create a provider',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Provider',
    content: {
      'application/json': {
        examples: {
          'Create provider response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                name: '360Sport',
                cursor: 'Cursor',
                url: 'www.provider.com',
                isActive: true,
                upcomingInterval: 30000,
                inPlayInterval: 30000,
                teamInterval: 3600000,
                leagueInterval: 3600000,
                config: {
                  theme: 'Theme',
                  settings: 'Default Settings',
                },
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
  @Post()
  create(@Body() createProviderDto: CreateProviderDto) {
    return this.providersService.create(createProviderDto);
  }

  @ApiOperation({
    summary: 'Find provider by Id',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Provider',
    content: {
      'application/json': {
        examples: {
          'Provider updated response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                name: '360Sport',
                cursor: 'Cursor',
                url: 'www.provider.com',
                isActive: true,
                upcomingInterval: 30000,
                inPlayInterval: 30000,
                teamInterval: 3600000,
                leagueInterval: 3600000,
                config: {
                  theme: 'Theme',
                  settings: 'Default Settings',
                },
                _v: 0,
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Update Provider By Id',
    content: {
      'application/json': {
        examples: {
          Provider: {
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
  @Get(':id')
  findOne(@Query('id') id: string) {
    return this.providersService.findOne(id);
  }

  @ApiOperation({
    summary: 'Update an provider',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Provider',
    content: {
      'application/json': {
        examples: {
          'Provider updated response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                _id: 'bf0e288d-03a9-4dea-8d4b-da1171ab1e50',
                name: '360Sport',
                cursor: 'Cursor',
                url: 'www.provider.com',
                isActive: true,
                upcomingInterval: 30000,
                inPlayInterval: 30000,
                teamInterval: 3600000,
                leagueInterval: 3600000,
                config: {
                  theme: 'Theme',
                  settings: 'Default Settings',
                },
                _v: 0,
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Update Provider By Id',
    content: {
      'application/json': {
        examples: {
          Provider: {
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
    @Query('id') id: string,
    @Body() updateProviderDto: UpdateProviderDto,
  ) {
    return this.providersService.update(id, updateProviderDto);
  }
}
