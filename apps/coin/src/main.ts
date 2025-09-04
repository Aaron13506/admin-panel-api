import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger, ValidationPipe } from '@nestjs/common';
import { CoinModule } from './coin.module';

async function bootstrap() {
  const logger = new Logger('Currency');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CoinModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [process.env.NATS_URL],
      },
    },
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.listen();
  logger.log('currency initialized');
}

bootstrap();
