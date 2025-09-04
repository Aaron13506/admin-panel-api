import { NestFactory } from '@nestjs/core';
import { PermissionsModule } from './permissions.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('Permissions');
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    PermissionsModule,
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
    }),
  );
  await app.listen();
  logger.log('permission initialized');
}
bootstrap();
