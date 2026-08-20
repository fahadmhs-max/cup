import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalAccessTokenGuard extends AuthGuard('jwt-access') {
  handleRequest<TUser = unknown>(_: unknown, user: TUser | false): TUser {
    return (user || undefined) as TUser;
  }
}
