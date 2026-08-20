import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { I18nContext } from 'nestjs-i18n';
import { AUTH_KEYS } from '../constants';

@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {
  handleRequest<TUser = unknown>(err: unknown, user: TUser | false): TUser {
    if (err || !user) {
      if (err instanceof UnauthorizedException) throw err;

      const message =
        I18nContext.current()?.t(AUTH_KEYS.REFRESH_TOKEN_MISSING) ??
        AUTH_KEYS.REFRESH_TOKEN_MISSING;

      throw new UnauthorizedException(message);
    }

    return user;
  }
}
