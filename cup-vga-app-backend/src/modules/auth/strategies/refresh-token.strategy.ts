import { Request } from 'express';
import { timingSafeEqual } from 'crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { I18nContext } from 'nestjs-i18n';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service';
import { UserService } from '../../user/user.service';
import { TokenType } from '../enums';
import { RefreshJwtPayload } from '../types/jwt-payload.type';
import { AUTH_KEYS } from '../constants';
import { RefreshTokenPrincipal } from '../interfaces';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    configService: ConfigService,
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_REFRESH_SECRET')!,
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    payload: RefreshJwtPayload,
  ): Promise<RefreshTokenPrincipal> {
    if (payload?.type !== TokenType.REFRESH) {
      throw new UnauthorizedException(t(AUTH_KEYS.INVALID_TOKEN_TYPE));
    }

    const refreshToken = (req.body as { refreshToken?: string })?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException(t(AUTH_KEYS.REFRESH_TOKEN_MISSING));
    }

    const user = await this.userService.findOneWithSecrets({
      _id: payload.sub,
    });

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException(t(AUTH_KEYS.REFRESH_TOKEN_REVOKED));
    }

    // A disabled account cannot mint new tokens.
    if (!user.isActive) {
      throw new UnauthorizedException(t(AUTH_KEYS.ACCOUNT_DISABLED));
    }

    const candidate = this.authService.hashRefreshToken(refreshToken);
    const stored = user.refreshTokenHash;

    if (
      candidate.length !== stored.length ||
      !timingSafeEqual(Buffer.from(candidate), Buffer.from(stored))
    ) {
      throw new UnauthorizedException(t(AUTH_KEYS.REFRESH_TOKEN_REVOKED));
    }

    return { user, refreshToken };
  }
}

function t(key: string): string {
  return I18nContext.current()?.t(key) ?? key;
}
