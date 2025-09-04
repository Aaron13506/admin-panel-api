import { Module } from '@nestjs/common';
import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';
import { SqlModule, SqlService } from '@app/sql';
import {
  ClientGrpcProxy,
  ClientsModule as MicroServiceClientsModule,
  Transport,
} from '@nestjs/microservices';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { Config } from 'libs/config.module';
import { EventsModule } from 'apps/events/src/events.module';
import { EventsController } from 'apps/events/src/events.controller';
import { EventsService } from 'apps/events/src/events.service';
import { ClientsGatewayService } from 'apps/gateway/src/clients/clients.service';
const config = new Config(); // Load environment variables

@Module({
  imports: [
    SqlModule,
    EventsModule,
    MicroServiceClientsModule.register([
      {
        name: 'HISTORICAL_SERVICE',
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
        name: 'CLIENTS_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [config.BACKEND_NATS_URL],
        },
      },
    ]),
  ],
  controllers: [ClientsController, EventsController],
  providers: [
    ClientsService,
    HistoricalNatsService,
    EventsService,
    ClientsGatewayService,
  ],
})
export class ClientsModule {}
