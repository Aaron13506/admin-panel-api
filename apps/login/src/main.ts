import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AuthModule } from './auth.module';
import { Config } from 'libs/config.module';

const config = new Config(); // Load environment variables

async function bootstrap() {
  const SERVICE_NAME = process.env.SERVICE_NAME || 'AuthMicroService';
  const logger = new Logger(SERVICE_NAME);
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [config.NATS_URL],
      },
    },
  );

  app.useLogger(logger);
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  
  await app.listen();
  
  logger.log(`Service is listening at ${config.NATS_URL} 🚀`);
}
bootstrap();