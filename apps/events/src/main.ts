import { NestFactory } from '@nestjs/core';
import { EventsModule } from './events.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { Logger } from '@nestjs/common';

const config = new Config(); // Load environment variables

async function bootstrap() {
  const logger = new Logger('Events');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    EventsModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [config.BACKEND_NATS_URL],
      },
    },
  );

  await app.listen();
  logger.log('Events Microservice is listening');
}
bootstrap();
