import { NestFactory } from '@nestjs/core';
import { LeagueModule } from './league.module';

async function bootstrap() {
  const app = await NestFactory.create(LeagueModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
