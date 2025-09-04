import { Module } from '@nestjs/common';
import { PermissionsController } from './permissions.controller';
import { PermissionsService } from './permissions.service';
import { SqlModule } from '@app/sql';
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
  controllers: [PermissionsController],
  providers: [PermissionsService],
})
export class PermissionsModule {}
