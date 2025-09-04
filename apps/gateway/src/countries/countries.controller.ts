import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CountriesService } from './countries.service';
import { CountriesFilter } from './interface/countries.interface';
import { CreateCountryDto } from './dto/createCountryDto';
import { UpdateCountryDto } from './dto/updateCountryDto';

@Controller('v1/country')
@ApiTags('Countries')
export class CountryController {
  constructor(private readonly countryService: CountriesService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtain a list of countries paginated and filtered',
  })
  @ApiQuery({
    name: 'uid',
    required: false,
    description: 'for filter country by id',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'For filter contry by name',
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
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Country list',
    content: {
      'application/json': {
        examples: {
          'Country list response': {
            value: {
              statusCode: 200,
              data: [
                {
                  _id: 'mt0o9s8psyct9v0sumo831l9',
                  name: 'Finlandia',
                },
                {
                  _id: 'a0ail65d446js3g1fftyucst',
                  name: 'Suecia',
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
  })
  getList(
    @Query('uid') uid?: string,
    @Query('name') name?: string,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
  ) {
    const params: CountriesFilter = {};

    params.page = parseInt(page as any);
    params.pageSize = parseInt(pageSize as any);

    if (name) {
      params.name = name;
    }

    if (uid) {
      params.uid = uid;
    }

    return this.countryService.findAllCountries(params);
  }

  @ApiOperation({
    summary: 'Create a Country',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Country,',
    content: {
      'application/json': {
        examples: {
          'Create Country response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                name: 'Name',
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
  @Post()
  create(@Body() body: CreateCountryDto) {
    return this.countryService.createCountry(body);
  }

  @ApiOperation({
    summary: 'Update one Country',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Country,',
    content: {
      'application/json': {
        examples: {
          'Update Country response': {
            value: {
              statusCode: 200,
              message: 'Ok',
              data: {
                name: 'Name',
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
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTeamDto: UpdateCountryDto) {
    return this.countryService.updateCountry(id, updateTeamDto);
  }
}
