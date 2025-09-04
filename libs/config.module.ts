import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Configurable } from 'ts-configurable';
import * as process from 'node:process';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.common', '.env'],
    }),
  ],
})
@Configurable()
export class Config {
  MONGODB_URL = null;
  NATS_URL = process.env.NATS_URL;
  BACKEND_NATS_URL = process.env.BACKEND_NATS_URL;
  JWT_SECRET = process.env.JWT_SECRET;
  API_BASE_URL = process.env.API_BASE_URL || 'https://api.anota.la';
  S3 = {
    key: process.env.AWS_ACCESS_KEY_ID || null,
    secret: process.env.AWS_SECRET_ACCESS_KEY || null,
    region: process.env.AWS_DEFAULT_REGION || null,
    bucket: process.env.AWS_BUCKET || null,
    endpoint: process.env.AWS_ENDPOINT || null,
    domain: process.env.AWS_PUBLIC_DOMAIN || null,
  };
}
