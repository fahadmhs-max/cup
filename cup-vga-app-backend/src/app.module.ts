import * as path from 'path';
import { randomUUID } from 'crypto';
import * as Joi from 'joi';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ClsModule } from 'nestjs-cls';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Module } from '@nestjs/common';
import {
  AcceptLanguageResolver,
  HeaderResolver,
  I18nModule,
  I18nValidationPipe,
  QueryResolver,
} from 'nestjs-i18n';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CategoryModule } from './modules/category/category.module';
import { RestaurantModule } from './modules/restaurant/restaurant.module';
import { OfferModule } from './modules/offer/offer.module';
import { FavoriteModule } from './modules/favorite/favorite.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { BannerModule } from './modules/banner/banner.module';
import { NotificationModule } from './modules/notification/notification.module';
import { AdminModule } from './modules/admin/admin.module';
import { UploadModule } from './modules/upload/upload.module';
import { DatabaseModule } from './modules/database';
import { LoggerModule } from './shared/logger';
import { SharedModule } from './shared/shared.module';
import { StorageModule } from './shared/storage';
import { AllExceptionsFilter } from './shared/filters';
import { I18nThrottlerGuard } from './shared/guards';
import { AccessTokenGuard } from './modules/auth/guards/access-token.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .required(),
        DATABASE_URL: Joi.string().required(),
        APP_SECRET: Joi.string().min(32).required(),
        BCRYPT_SALT_ROUNDS: Joi.number().min(10).max(15).default(12),
        CORS_ORIGINS: Joi.string().allow('').default(''),
        SWAGGER_USER: Joi.string().optional(),
        SWAGGER_PASSWORD: Joi.string().optional(),
        THROTTLE_TTL: Joi.number().default(60),
        THROTTLE_LIMIT: Joi.number().default(60),
        JWT_ACCESS_SECRET: Joi.string().min(32).required(),
        JWT_ACCESS_TTL: Joi.string()
          .pattern(/^\d+[smhd]$/)
          .required(),
        JWT_REFRESH_SECRET: Joi.string().min(32).required(),
        JWT_REFRESH_TTL: Joi.string()
          .pattern(/^\d+[smhd]$/)
          .required(),
        JWT_VERIFICATION_SECRET: Joi.string().min(32).required(),
        JWT_VERIFICATION_TTL: Joi.string()
          .pattern(/^\d+[smhd]$/)
          .required(),
        JWT_ADMIN_ACCESS_SECRET: Joi.string().min(32).required(),
        JWT_ADMIN_ACCESS_TTL: Joi.string()
          .pattern(/^\d+[smhd]$/)
          .default('15m'),
        JWT_ADMIN_REFRESH_SECRET: Joi.string().min(32).required(),
        JWT_ADMIN_REFRESH_TTL: Joi.string()
          .pattern(/^\d+[smhd]$/)
          .default('1d'),
        JWT_ADMIN_REFRESH_TTL_REMEMBER: Joi.string()
          .pattern(/^\d+[smhd]$/)
          .default('30d'),
        ADMIN_SEED_EMAIL: Joi.string().email().optional(),
        ADMIN_SEED_PASSWORD: Joi.string().min(6).optional(),
        ADMIN_SEED_NAME: Joi.string().optional(),
        LOG_LEVEL: Joi.string()
          .valid('error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly')
          .optional(),
        DEFAULT_LANGUAGE: Joi.string().valid('en', 'ar').default('en'),
        AWS_ACCESS_KEY_ID: Joi.string().required(),
        AWS_SECRET_ACCESS_KEY: Joi.string().required(),
        AWS_REGION: Joi.string().default('ap-south-1'),
        AWS_S3_BUCKET: Joi.string().required(),
        AWS_S3_PUBLIC_READ: Joi.boolean().default(true),
        AWS_S3_PUBLIC_BASE_URL: Joi.string().uri().allow('').optional(),
        AWS_S3_SIGNED_URL_TTL: Joi.number().default(900),
        SMS_BASE_URL: Joi.string().uri().required(),
        SMS_USERNAME: Joi.string().required(),
        SMS_PASSWORD: Joi.string().required(),
        SMS_CUSTOMERID: Joi.string().required(),
        SMS_SENDER: Joi.string().required(),
        SMS_OTP_BRAND: Joi.string().optional(),
        SMS_DEFDATE: Joi.string().allow('').default(''),
        SMS_ISBLINK: Joi.boolean().default(false),
        SMS_ISFLASH: Joi.boolean().default(false),
        SMS_TIMEOUT_MS: Joi.number().default(15000),
        // Expose OTP in API responses while no SMS/email channel is live for a
        // given identifier. Turn OFF in production once delivery is in place.
        SMS_DEBUG_RETURN_OTP: Joi.boolean().default(true),
      }),
    }),
    EventEmitterModule.forRoot(),
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        generateId: true,
        idGenerator: (req: { headers: Record<string, string | string[]> }) => {
          const incoming = req.headers['x-request-id'];
          return typeof incoming === 'string' ? incoming : randomUUID();
        },
        setup: (cls, req: { headers: Record<string, string | string[]> }) => {
          cls.set('requestId', cls.getId());
          (req as unknown as { id: string }).id = cls.getId();
        },
      },
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('THROTTLE_TTL')! * 1000,
          limit: configService.get<number>('THROTTLE_LIMIT')!,
        },
      ],
    }),
    I18nModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        fallbackLanguage: configService.get<string>('DEFAULT_LANGUAGE') ?? 'en',
        loaderOptions: {
          path: path.join(__dirname, '/shared/i18n/'),
          watch: configService.get<string>('NODE_ENV') !== 'production',
        },
        typesOutputPath: path.join(
          process.cwd(),
          'src/shared/i18n/generated/i18n.generated.ts',
        ),
      }),
      resolvers: [
        new QueryResolver(['lang']),
        new HeaderResolver(['x-lang']),
        AcceptLanguageResolver,
      ],
    }),
    LoggerModule,
    SharedModule,
    StorageModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    CategoryModule,
    RestaurantModule,
    OfferModule,
    FavoriteModule,
    CatalogModule,
    BannerModule,
    NotificationModule,
    AdminModule,
    UploadModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new I18nValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: false },
      }),
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_GUARD,
      useClass: I18nThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AccessTokenGuard,
    },
  ],
})
export class AppModule {}
