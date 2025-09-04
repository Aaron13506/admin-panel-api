import { NestFactory } from '@nestjs/core';
import { SportsModule } from './sports.module';
import { Logger } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Config } from 'libs/config.module';

const config = new Config();
async function bootstrap() {
  const logger = new Logger('sports');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    SportsModule,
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
