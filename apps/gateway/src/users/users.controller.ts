import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Inject,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { paginationDto } from 'apps/gateway/common/dtos/paginationDto';
import { catchError } from 'rxjs';

@ApiTags('users')
@Controller('v1/admin/users')
export class UsersController {
  constructor(
    @Inject('USER_SERVICE') private readonly userProxy: ClientProxy,
  ) {}
  //Create a new User
  @ApiOperation({ summary: 'Create new User' })
  @ApiResponse({
    status: 200,
    description: 'New User',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'active' },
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
              example: ['name must be a string', 'email must be an email'],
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
              example: ['Already Exist'],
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
  async create(@Body() createUserDto: CreateUserDto) {
    return this.userProxy.send('createUserService', createUserDto).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  //Get all Users
  @ApiOperation({ summary: 'Users List' })
  @ApiResponse({
    status: 200,
    description: 'Get all Users',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'active' },
          },
        },
      },
    },
  })
  @Get()
  findAll(@Query() paginationDto: paginationDto) {
    return this.userProxy.send('findAllUserService', paginationDto);
  }
  //Get User By Id
  @ApiOperation({ summary: 'User By Id' })
  @ApiResponse({
    status: 200,
    description: 'Get a user by id',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'active' },
            country: { type: 'string' },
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
              example: ['Value must be a number'],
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
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userProxy.send('findOneUserService', { id });
  }

  //Update User
  @ApiOperation({ summary: 'Update User By Id' })
  @ApiResponse({
    status: 200,
    description: 'Update a user information',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'active' },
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
                'Value must be a number',
                'Name must be a string',
                'Email must be an email',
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
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userProxy
      .send('updateUserService', { id, ...updateUserDto })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }
  //Remove a User
  @ApiOperation({ summary: 'Remove User' })
  @ApiResponse({
    status: 200,
    description: 'Remove an user',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            email: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'Inactive' },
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
              example: ['Value must be a number'],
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
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userProxy.send('removeUserService', { id }).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }
}
