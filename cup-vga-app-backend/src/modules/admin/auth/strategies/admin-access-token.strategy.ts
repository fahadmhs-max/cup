import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { I18nContext } from 'nestjs-i18n';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AdminAuthService } from '../admin-auth.service';
import { AdminDocument } from '../models/admin.schema';
import { AdminTokenType } from '../enums';
import { AdminAccessJwtPayload } from '../types/admin-jwt-payload.type';
import { ADMIN_AUTH_KEYS } from '../constants';

@Injectable()
export class AdminAccessTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-admin-access',
) {
  constructor(
    configService: ConfigService,
    private readonly adminAuthService: AdminAuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ADMIN_ACCESS_SECRET')!,
    });
  }

  async validate(payload: AdminAccessJwtPayload): Promise<AdminDocument> {
    if (payload?.type !== AdminTokenType.ACCESS) {
      throw new UnauthorizedException(t(ADMIN_AUTH_KEYS.INVALID_TOKEN_TYPE));
    }

    const admin = await this.adminAuthService.findById(payload.sub);

    if (!admin) {
      throw new UnauthorizedException(t(ADMIN_AUTH_KEYS.UNAUTHORIZED));
    }

    return admin;
  }
}

function t(key: string): string {
  return I18nContext.current()?.t(key) ?? key;
}
