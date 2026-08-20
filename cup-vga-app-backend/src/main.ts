import helmet from 'helmet';
import basicAuth from 'express-basic-auth';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { Logger, VersioningType } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT')!;
  const env = configService.get<string>('NODE_ENV') ?? 'development';
  const corsOrigins = (configService.get<string>('CORS_ORIGINS') ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableShutdownHooks();
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  app.use(helmet());
  app.enableCors({
    origin: corsOrigins.length ? corsOrigins : false,
    credentials: true,
  });
  app.enableVersioning({
    type: VersioningType.URI,
    prefix: 'api/v',
    defaultVersion: '1',
  });

  const swaggerUser = configService.get<string>('SWAGGER_USER');
  const swaggerPassword = configService.get<string>('SWAGGER_PASSWORD');

  if (swaggerUser && swaggerPassword) {
    app.use(
      ['/docs', '/docs-json'],
      basicAuth({
        challenge: true,
        users: { [swaggerUser]: swaggerPassword },
      }),
    );
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Cup')
    .setDescription('Backend Restful API For Cup Project.')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port);

  const logger = new Logger('Bootstrap');

  logger.log(
    `Cup backend listening on http://localhost:${port}/api/v1 (env=${env}) — docs at /docs`,
  );
}

bootstrap().catch((err) => {
  const logger = new Logger('Bootstrap');

  logger.error(
    'Failed to start application',
    err instanceof Error ? err.stack : String(err),
  );

  process.exit(1);
});
