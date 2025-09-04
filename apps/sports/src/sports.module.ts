import { Module } from '@nestjs/common';
import { SportsController } from './sports.controller';
import { SportsService } from './sports.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { ClientsGatewayService } from 'apps/gateway/src/clients/clients.service';

const config = new Config();

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'SPORT_SERVICE',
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
  controllers: [SportsController],
  providers: [SportsService, ClientsGatewayService],
})
export class SportsModule {}
