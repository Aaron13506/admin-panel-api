import { NestFactory } from '@nestjs/core';
import { ClientsModule } from './clients.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { Config } from 'libs/config.module';

const config = new Config(); // Load environment variables

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ClientsModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [config.NATS_URL],
      },
    },
  );

  await app.listen();
  console.log('Clients initialized!');
}
bootstrap();
