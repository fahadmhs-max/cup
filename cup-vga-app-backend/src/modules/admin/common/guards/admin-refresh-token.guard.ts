import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { I18nContext } from 'nestjs-i18n';
import { ADMIN_AUTH_KEYS } from '../../auth/constants';

@Injectable()
export class AdminRefreshTokenGuard extends AuthGuard('jwt-admin-refresh') {
  handleRequest<TUser = unknown>(err: unknown, user: TUser | false): TUser {
    if (err || !user) {
      if (err instanceof UnauthorizedException) throw err;

      const message =
        I18nContext.current()?.t(ADMIN_AUTH_KEYS.REFRESH_TOKEN_MISSING) ??
        ADMIN_AUTH_KEYS.REFRESH_TOKEN_MISSING;

      throw new UnauthorizedException(message);
    }

    return user;
  }
}
