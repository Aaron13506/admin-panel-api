import * as winston from 'winston';
import 'winston-daily-rotate-file';
import { SqlService } from '@app/sql';
import { APP_FILTER } from '@nestjs/core';
import { Config } from 'libs/config.module';
import { WinstonModule } from 'nest-winston';
import { ConfigModule } from '@nestjs/config';
import { BetsService } from './bets/bets.service';
import { GatewayService } from './gateway.service';
import { TeamService } from './teams/team.service';
import { AuthController } from './auth/auth.controller';
import { CoinController } from './coin/coin.controller';
import { BetsController } from './bets/bets.controller';
import { TeamController } from './teams/team.controller';
import { GatewayController } from './gateway.controller';
import { GeneralService } from './general/general.service';
import { UsersController } from './users/users.controller';
import { RolesController } from './roles/roles.controller';
import { SettingService } from './setting/setting.service';
import { StorageService } from './storage/storage.service';
import { EventsModule } from 'apps/events/src/events.module';
import { SportsModule } from 'apps/sports/src/sports.module';
import { LeagueModule } from 'apps/league/src/league.module';
import { BetTypesService } from './betTypes/bettypes.service';
import { SportsService } from 'apps/sports/src/sports.service';
import { ProviderService } from './providers/provider.service';
import { LeagueService } from 'apps/league/src/league.service';
import { EventsService } from 'apps/events/src/events.service';
import { AuthMiddleware } from './middlewares/auth.middleware';
import { EventSocket } from 'apps/gateway/src/events.websocket';
import { StorageController } from './storage/storage.controller';
import { GeneralController } from './general/general.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CountriesService } from './countries/countries.service';
import { ClientsController } from './clients/clients.controller';
import { SettingController } from './setting/setting.controller';
import { ClientsGatewayService } from './clients/clients.service';
import { BetTypesController } from './betTypes/bettypes.controller';
import { FakeClientsService } from './clients/clients.fake.service';
import { LeagueController } from 'apps/league/src/league.controller';
import { EventsController } from 'apps/events/src/events.controller';
import { SportsController } from 'apps/sports/src/sports.controller';
import { AllExceptionsFilter } from '../common/filters/errorsFilter';
import { CountryController } from './countries/countries.controller';
import { ProvidersController } from './providers/provider.controller';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { HistoricalModule } from 'apps/historical/src/historical.module';
import { FakeClientsController } from './clients/clients.fake.controller';
import { PermissionController } from './permission/permission.controller';
import { AdminClientsController } from './clients/admin.clients.controller';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { BetTypeTemplatesService } from './betTypeTemplates/bettypetemplates.service';
import { DockerLogController } from 'apps/gateway/src/dockerlogs/dockerlogs.controller';
import { BetTypeTemplatesController } from './betTypeTemplates/bettypetemplates.controller';

import { BannerController } from './banners/banner.controller';
import { BannerService } from './banners/banner.service';

const config = new Config(); // Load environment variables

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.common', '.env'],
      isGlobal: true,
    }),
    EventsModule,
    SportsModule,
    LeagueModule,
    HistoricalModule,
    ClientsModule.register([
      {
        name: 'AUTH_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
      {
        name: 'CLIENTS_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
      {
        name: 'USER_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
      {
        name: 'COIN_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
      {
        name: 'BACKEND_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.BACKEND_NATS_URL],
        },
      },
      {
        name: 'ROLES_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
      {
        name: 'PERMISSIONS_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
      {
        name: 'SPORT_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.BACKEND_NATS_URL],
        },
      },
      {
        name: 'LEAGUE_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.BACKEND_NATS_URL],
        },
      },
      {
        name: 'HISTORICAL_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
    ]),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.DailyRotateFile({
          dirname: './logs', // Folder where logs will be stored
          filename: 'api-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '2d',
          level: 'error',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.errors({ stack: true }),
            winston.format.json(),
          ),
        }),
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple(),
          ),
        }),
      ],
    }),
  ],
  controllers: [
    GatewayController,
    AdminClientsController,
    ClientsController,
    CoinController,
    CountryController,
    UsersController,
    FakeClientsController,
    EventsController,
    RolesController,
    PermissionController,
    AuthController,
    SportsController,
    LeagueController,
    SettingController,
    ProvidersController,
    BetTypesController,
    BetTypeTemplatesController,
    BetsController,
    GeneralController,
    TeamController,
    BannerController,
    StorageController,
    // Conditionally include DockerLogController in production
    ...(process.env.NODE_ENV === 'production' ? [DockerLogController] : []),
  ],
  providers: [
    GatewayService,
    ClientsGatewayService,
    FakeClientsService,
    EventsService,
    SportsService,
    LeagueService,
    SqlService,
    SettingService,
    ProviderService,
    CountriesService,
    TeamService,
    EventSocket,
    BannerService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    HistoricalNatsService,
    BetTypesService,
    BetTypeTemplatesService,
    BetsService,
    GeneralService,
    StorageService,
  ],
})

// Export gateway module and apply middlewares here
export class GatewayModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(BetsController, EventsController);
  }
}
