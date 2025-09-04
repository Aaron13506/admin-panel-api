import { Global, Module } from '@nestjs/common';
import { mongoProviders } from './mongo.providers';
import { ConfigModule } from '@nestjs/config';
@Global()
@Module({
  imports: [ConfigModule],
  providers: [...mongoProviders],
  exports: [...mongoProviders],
})
export class MongoModule {}
