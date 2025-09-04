import { Module } from '@nestjs/common';
import { CoinController } from './coin.controller';
import { SqlModule } from '@app/sql';
import { CoinService } from './coin.service';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';

const config = new Config();
@Module({
  controllers: [CoinController],
  providers: [CoinService, HistoricalNatsService],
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
})
export class CoinModule {}
