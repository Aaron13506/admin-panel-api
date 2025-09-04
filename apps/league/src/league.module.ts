import { Module } from '@nestjs/common';
import { LeagueController } from './league.controller';
import { LeagueService } from './league.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { ClientsGatewayService } from 'apps/gateway/src/clients/clients.service';
import { SqlModule } from '@app/sql';

const config = new Config();
@Module({
  imports: [
     SqlModule,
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
  controllers: [LeagueController],
  providers: [LeagueService, ClientsGatewayService],
})
export class LeagueModule {}
