import { Module } from '@nestjs/common';
import { HistoricalMicroserviceController } from './historical.controller';
import { HistoricalNatsService } from './historical.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { SqlModule } from '@app/sql';
const config = new Config(); // Load environment variables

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
  controllers: [HistoricalMicroserviceController],
  providers: [HistoricalNatsService],
  exports: [HistoricalNatsService],
})
export class HistoricalModule {}
