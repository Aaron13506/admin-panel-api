import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { SqlModule } from '@app/sql';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';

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
  controllers: [UsersController],
  providers: [UsersService, HistoricalNatsService],
})
export class UsersModule {}
