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
  Put,
  Query,
} from '@nestjs/common';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { paginationDto } from 'apps/gateway/common/dtos/paginationDto';
import { catchError } from 'rxjs';
import { AssingPermissionDto } from './dto/assing-permission-to-role.dto';

@ApiTags('Permissions')
@Controller('v1/admin/permission')
export class PermissionController {
  constructor(
    @Inject('PERMISSIONS_SERVICE')
    private readonly permissionProxy: ClientProxy,
  ) {}

  @ApiOperation({ summary: 'Create new Permission' })
  @ApiResponse({
    status: 200,
    description: 'New Permission',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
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
  create(@Body() createPermissionDto: CreatePermissionDto) {
    return this.permissionProxy
      .send('createPermissionMicroservice', createPermissionDto)
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @ApiOperation({ summary: 'Permissions List' })
  @ApiResponse({
    status: 200,
    description: 'Get all Permissions',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            status: { type: 'boolean' },
          },
        },
      },
    },
  })
  @Get()
  findAll(@Query() paginationDto: paginationDto) {
    return this.permissionProxy.send(
      'findAllPermissionMicroservice',
      paginationDto,
    );
  }

  @ApiOperation({ summary: 'Permission By Id' })
  @ApiResponse({
    status: 200,
    description: 'Get permission by id',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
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
    return this.permissionProxy
      .send('findOnePermissionMicroservice', { id })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @ApiOperation({ summary: 'Permissions By Role' })
  @ApiResponse({
    status: 200,
    description: 'Get permissions by Role',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            status: { type: 'boolean' },
            created_at: { type: 'date' },
            updated_at: { type: 'date' },
            permissions: { type: 'array' },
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
  @Get('searchByRole/:nameRole')
  findByRole(@Param('nameRole') nameRole: string) {
    return this.permissionProxy.send('findPermissionsByRoleMicroservice', {
      nameRole,
    });
  }

  @ApiOperation({ summary: 'Update Permission By Id' })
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
    @Body() updatePermissionDto: UpdatePermissionDto,
  ) {
    return this.permissionProxy
      .send('updatePermissionMicroservice', {
        id,
        ...updatePermissionDto,
      })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }

  @ApiOperation({ summary: 'Assing Permission to role' })
  @ApiResponse({
    status: 200,
    description: 'Assing permission to role',
    content: {
      'aplication/json': {
        schema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            status: { type: 'boolean' },
            created_at: { type: 'date' },
            updated_at: { type: 'date' },
            permission: { type: 'array' },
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
                'idRole must be a string',
                'idPermission must be a string',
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
              example: ['Permission already exist'],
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
  @Put('assingPermissionToRole')
  assingRoleToUserId(@Body() assingPermissionDto: AssingPermissionDto) {
    return this.permissionProxy
      .send('assingPermissionToRole', assingPermissionDto)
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
    return this.permissionProxy
      .send('removePermissionMicroservice', { id })
      .pipe(
        catchError((err) => {
          throw new RpcException(err);
        }),
      );
  }
}
