import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './gateway.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { AllExceptionsFilter } from '../common/filters/errorsFilter';
import { HistoricalNatsService } from 'apps/historical/src/historical.service';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(GatewayModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const cors = configService.get('CORS_ORIGIN');

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe());
  const historicalNatsService = app.get(HistoricalNatsService);
  app.useGlobalFilters(new AllExceptionsFilter(historicalNatsService));

  // Cast app to INestApplication & Express to access 'set'
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.set('trust proxy', true);

  // Swagger config
  const config = new DocumentBuilder()
    .setTitle('Sportbook API')
    .setDescription('The sportbook API description')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('sportsbook')
    .build();

  // Create the Swagger document directly instead of using a factory
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('531dd-5c0e80e3-a6db0ac9/api', app, document);
  app.enableCors({
    origin: (origin, callback) => {
      if (cors.indexOf(origin) !== -1 || !origin) {
        callback(null, true);
      } else {
        callback(
          new Error(
            'Not allowed by Cors from ' + origin + ' and valids ' + cors,
          ),
          false,
        );
      }
    },
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  const natsURL = configService.get('NATS_URL');
  console.log(`Connecting to ${natsURL}`);
  await app.listen(configService.get('PORT'));
}
bootstrap();
