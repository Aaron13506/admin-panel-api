import { Module } from '@nestjs/common';
import { NatsService } from './nats.service';
import { natsProviders } from './nats.providers';

@Module({
  providers: [NatsService, ...natsProviders],
  exports: [NatsService, ...natsProviders],
})
export class NatsModule {}
