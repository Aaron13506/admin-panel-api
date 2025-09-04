import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { SqlService } from '@app/sql';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { ClientsGatewayService } from 'apps/gateway/src/clients/clients.service';
const config = new Config(); // Load environment variables

@Module({
  imports: [
    ClientsModule.register([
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
  controllers: [EventsController],
  providers: [EventsService, SqlService, ClientsGatewayService],
})
export class EventsModule {}
