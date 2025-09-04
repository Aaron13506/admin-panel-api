import { SqlModule } from '@app/sql';
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { BannerService } from './banner.service';
import { ClientsGatewayService } from '../clients/clients.service';
import { BannerController } from './banner.controller';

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
  controllers: [BannerController],
  providers: [BannerService, ClientsGatewayService],
})
export class BannerModule {}
