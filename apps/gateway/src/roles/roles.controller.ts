import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { catchError } from 'rxjs';
import { paginationDto } from 'apps/gateway/common/dtos/paginationDto';
import { AssingRoleToUserDto } from './dto/assing-role-to-user.dto';

@ApiTags('roles')
@Controller('v1/admin/roles')
export class RolesController {
  constructor(
    @Inject('ROLES_SERVICE') private readonly rolesProxy: ClientProxy,
  ) {}

  @ApiOperation({ summary: 'Create new Role' })
  @ApiResponse({
    status: 200,
    description: 'New Role',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            type: { type: 'string' },
            status: { type: 'boolean true' },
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
                'description must be a string',
                'type must be a string',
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
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesProxy.send('createRoleMicroservice', createRoleDto).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  @ApiOperation({ summary: 'Roles List' })
  @ApiResponse({
    status: 200,
    description: 'Get all Roles',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            type: { type: 'string' },
            status: { type: 'boolean' },
          },
        },
      },
    },
  })
  @Get()
  findAll(@Query() paginationDto: paginationDto) {
    return this.rolesProxy.send('findAllRolesMicroservice', paginationDto);
  }

  @ApiOperation({ summary: 'Role By Id' })
  @ApiResponse({
    status: 200,
    description: 'Get role by id',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            type: { type: 'string' },
            status: { type: 'boolean' },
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
              example: ['Value must be a string'],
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
              example: ['Not Found'],
            },
          },
        },
      },
    },
  })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rolesProxy.send('findOneRoleMicroservice', { id }).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }

  @ApiOperation({ summary: 'Update role By Id' })
  @ApiResponse({
    status: 200,
    description: 'Update permission information',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            type: { type: 'string' },
            status: { type: 'boolean' },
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
                'Value must be a string',
                'Name must be a string',
                'Description must be a string',
                'Type must be a string',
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
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.rolesProxy
      .send('updateRoleMicroservice', {
        id,
        ...updateRoleDto,
      })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @ApiOperation({ summary: 'Assing Role to user' })
  @ApiResponse({
    status: 200,
    description: 'Assing role to user',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            name: { type: 'string' },
            country: { type: 'string' },
            status: { type: 'boolean' },
            roleId: { type: 'string' },
            created_at: { type: 'date' },
            updated_at: { type: 'date' },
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
              example: ['idRole must be a string', 'idUser must be a number'],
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
              example: ['User already has a role'],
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
  @Put('assingRoletoUser')
  assingRoleToUserId(@Body() assingRoleToUserDto: AssingRoleToUserDto) {
    return this.rolesProxy
      .send('assingRoleToUserMicroservice', assingRoleToUserDto)
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @ApiOperation({ summary: 'Remove Permission' })
  @ApiResponse({
    status: 200,
    description: 'Remove a permission',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            type: { type: 'string' },
            status: { type: 'boolean false' },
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
              example: ['Value must be a string'],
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
    return this.rolesProxy.send('removeRoleMicroservice', id).pipe(
      catchError((err) => {
        throw new RpcException(err);
      }),
    );
  }
}
