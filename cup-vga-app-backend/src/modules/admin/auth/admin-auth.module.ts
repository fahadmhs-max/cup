import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { DatabaseModule } from '../../database';
import { AdminAuthController } from './admin-auth.controller';
import { AdminSettingsController } from './admin-settings.controller';
import { AdminAuthService } from './admin-auth.service';
import { AdminAccessTokenStrategy } from './strategies/admin-access-token.strategy';
import { AdminRefreshTokenStrategy } from './strategies/admin-refresh-token.strategy';
import { AdminDocument, AdminSchema } from './models/admin.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: AdminDocument.name, schema: AdminSchema },
    ]),
    PassportModule,
    JwtModule.register({}),
  ],
  controllers: [AdminAuthController, AdminSettingsController],
  providers: [
    AdminAuthService,
    AdminAccessTokenStrategy,
    AdminRefreshTokenStrategy,
  ],
  exports: [AdminAuthService],
})
export class AdminAuthModule {}
