import { Module } from '@nestjs/common';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { SqlModule } from '@app/sql';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { UsersService } from 'apps/users/src/users.service';

const config = new Config();
@Module({
  imports: [
    SqlModule,
    ClientsModule.register([
      {
        name: 'HISTORICAL_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.NATS_URL],
        },
      },
    ]),
  ],
  controllers: [RolesController],
  providers: [RolesService, HistoricalNatsService, UsersService],
})
export class RolesModule {}
