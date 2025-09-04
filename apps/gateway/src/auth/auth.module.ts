import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthController } from './auth.controller';
import { Config } from 'libs/config.module';

const config = new Config(); // Load environment variables

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        imports: [ConfigModule],
        name: 'AUTH_SERVICE',
        useFactory: async () => ({
          transport: Transport.NATS,
          options: {
            servers: [config.NATS_URL],
          },
        }),
        inject: [],
      },
    ]),
  ],
  controllers: [AuthController],
})
export class AuthModule {}
