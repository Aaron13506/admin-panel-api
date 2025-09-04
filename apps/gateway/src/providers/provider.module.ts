import { Module } from '@nestjs/common';
import { ProviderService } from './provider.service';
import { ProvidersController } from './provider.controller';

@Module({
  controllers: [ProvidersController],
  providers: [ProviderService],
  exports: [ProviderModule],
})
export class ProviderModule {}
