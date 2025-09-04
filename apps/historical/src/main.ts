import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { Config } from 'libs/config.module';
import { HistoricalModule } from './historical.module';
const config = new Config(); // Load environment variables

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    HistoricalModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [config.NATS_URL],
      },
    },
  );

  await app.listen();
}
bootstrap();
