import { Request } from 'express';
import { timingSafeEqual } from 'crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { I18nContext } from 'nestjs-i18n';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AdminAuthService } from '../admin-auth.service';
import { AdminTokenType } from '../enums';
import { AdminRefreshJwtPayload } from '../types/admin-jwt-payload.type';
import { ADMIN_AUTH_KEYS } from '../constants';
import { AdminRefreshPrincipal } from '../interfaces';

@Injectable()
export class AdminRefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-admin-refresh',
) {
  constructor(
    configService: ConfigService,
    private readonly adminAuthService: AdminAuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ADMIN_REFRESH_SECRET')!,
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    payload: AdminRefreshJwtPayload,
  ): Promise<AdminRefreshPrincipal> {
    if (payload?.type !== AdminTokenType.REFRESH) {
      throw new UnauthorizedException(t(ADMIN_AUTH_KEYS.INVALID_TOKEN_TYPE));
    }

    const refreshToken = (req.body as { refreshToken?: string })?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException(t(ADMIN_AUTH_KEYS.REFRESH_TOKEN_MISSING));
    }

    const admin = await this.adminAuthService.findByIdWithSecrets(payload.sub);

    if (!admin || !admin.refreshTokenHash) {
      throw new UnauthorizedException(t(ADMIN_AUTH_KEYS.REFRESH_TOKEN_REVOKED));
    }

    const candidate = this.adminAuthService.hashRefreshToken(refreshToken);
    const stored = admin.refreshTokenHash;

    if (
      candidate.length !== stored.length ||
      !timingSafeEqual(Buffer.from(candidate), Buffer.from(stored))
    ) {
      throw new UnauthorizedException(t(ADMIN_AUTH_KEYS.REFRESH_TOKEN_REVOKED));
    }

    return { admin, refreshToken, remember: payload.remember ?? false };
  }
}

function t(key: string): string {
  return I18nContext.current()?.t(key) ?? key;
}
