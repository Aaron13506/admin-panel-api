import { Module } from '@nestjs/common';
import { ClientsCoinController } from './clients-coin.controller';
import { ClientsCoinService } from './clients-coin.service';

@Module({
  imports: [],
  controllers: [ClientsCoinController],
  providers: [ClientsCoinService],
})
export class ClientsCoinModule {}
