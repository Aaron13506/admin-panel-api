import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Inject,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { CreateCoinDto } from './dto/create-coin.dto';
import { UpdateCoinDto } from './dto/update-coin.dto';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError } from 'rxjs';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { paginationDto } from 'apps/gateway/common/dtos/paginationDto';

@ApiTags('currencies')
@Controller('v1/admin/currency')
export class CoinController {
  constructor(
    @Inject('COIN_SERVICE') private readonly coinsProxy: ClientProxy,
  ) {}
  //Create a new Currency
  @ApiOperation({ summary: 'Create a new Currency' })
  @ApiResponse({
    status: 200,
    description: 'New Currency',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            uuid: { type: 'string' },
            name: { type: 'string' },
            prefix: { type: 'string' },
            status: { type: 'boolean' },
            created_at: { type: 'date' },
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
              example: ['name must be a string', 'prefix must be a string'],
            },
            error: {
              type: 'string',
              example: ['BAD REQUEST'],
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
              example: ['Prefix Already Exist'],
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
  async create(@Body() createCoinDto: CreateCoinDto) {
    return this.coinsProxy.send('createCoinMicroservice', createCoinDto);
  }
  // Get All Currencies
  @ApiOperation({ summary: 'Get all Currencies' })
  @ApiResponse({
    status: 200,
    description: 'Currencies list',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            uuid: { type: 'string' },
            name: { type: 'string' },
            prefix: { type: 'string' },
            status: { type: 'boolean' },
            created_at: { type: 'date' },
          },
        },
      },
    },
  })
  @Get()
  findAll(@Query() paginationDto: paginationDto) {
    return this.coinsProxy.send('findAllCoinMicroservice', paginationDto);
  }

  //Get Currency By Id
  @ApiOperation({ summary: 'Get Currency By id' })
  @ApiResponse({
    status: 200,
    description: 'Currency by Id',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            uuid: { type: 'string' },
            name: { type: 'string' },
            prefix: { type: 'string' },
            status: { type: 'boolean' },
            created_at: { type: 'date' },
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
              example: ['Validation failed (uuid is expected)'],
            },
            error: {
              type: 'string',
              example: ['BAD REQUEST'],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 404 },
            message: {
              type: 'string',
              example: ['Not Found'],
            },
            error: {
              type: 'string',
              example: ['NOT FOUND'],
            },
          },
        },
      },
    },
  })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.coinsProxy.send('findOneCoinMicroservice', { id }).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  //Update Currency Controller
  @ApiOperation({ summary: 'Update Currency' })
  @ApiResponse({
    status: 200,
    description: 'Update Currency By Id',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            uuid: { type: 'string' },
            name: { type: 'string' },
            prefix: { type: 'string' },
            status: { type: 'boolean' },
            created_at: { type: 'date' },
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
                'name must be a string',
                'prefix must be a string',
                'Validation failed (uuid is expected)',
              ],
            },
            error: {
              type: 'string',
              example: ['BAD REQUEST'],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 404 },
            message: {
              type: 'string',
              example: ['Not Found'],
            },
            error: {
              type: 'string',
              example: ['NOT FOUND'],
            },
          },
        },
      },
    },
  })
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCoinDto: UpdateCoinDto,
  ) {
    return this.coinsProxy
      .send('updateCoinMicroservice', {
        id,
        ...updateCoinDto,
      })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  //Remove Currency Controller
  @ApiOperation({ summary: 'Remove Currency' })
  @ApiResponse({ status: 200, description: 'Remove Currency' })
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
              example: ['Validation failed (uuid is expected)'],
            },
            error: {
              type: 'string',
              example: ['BAD REQUEST'],
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Bad Request',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 404 },
            message: {
              type: 'string',
              example: ['Not Found'],
            },
            error: {
              type: 'string',
              example: ['NOT FOUND'],
            },
          },
        },
      },
    },
  })
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.coinsProxy.send('removeCoinMicroservice', id).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }
}
