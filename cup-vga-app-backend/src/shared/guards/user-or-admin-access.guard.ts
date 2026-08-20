import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Accepts a valid customer access token OR a valid admin access token.
 * Used for resources both audiences read (e.g. category listings). Pair with
 * `@Public()` to bypass the global customer-only AccessTokenGuard.
 */
@Injectable()
export class UserOrAdminAccessGuard extends AuthGuard([
  'jwt-access',
  'jwt-admin-access',
]) {
  handleRequest<TUser = unknown>(err: unknown, user: TUser | false): TUser {
    if (err || !user) {
      if (err instanceof UnauthorizedException) throw err;
      throw new UnauthorizedException();
    }
    return user;
  }
}
