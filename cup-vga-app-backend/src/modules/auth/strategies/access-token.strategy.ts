import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ClsService } from 'nestjs-cls';
import { I18nContext } from 'nestjs-i18n';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import { UserDocument } from '../../user/models/user.schema';
import { TokenType } from '../enums';
import { AccessJwtPayload } from '../types/jwt-payload.type';
import { AUTH_KEYS } from '../constants';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    configService: ConfigService,
    private readonly userService: UserService,
    private readonly cls: ClsService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET')!,
    });
  }

  async validate(payload: AccessJwtPayload): Promise<UserDocument> {
    if (payload?.type !== TokenType.ACCESS) {
      throw new UnauthorizedException(
        I18nContext.current()?.t(AUTH_KEYS.INVALID_TOKEN_TYPE) ??
          AUTH_KEYS.INVALID_TOKEN_TYPE,
      );
    }

    const user = await this.userService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException(
        I18nContext.current()?.t(AUTH_KEYS.USER_NO_LONGER_EXISTS) ??
          AUTH_KEYS.USER_NO_LONGER_EXISTS,
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        I18nContext.current()?.t(AUTH_KEYS.ACCOUNT_DISABLED) ??
          AUTH_KEYS.ACCOUNT_DISABLED,
      );
    }

    if (this.cls.isActive()) {
      this.cls.set('userId', user._id.toString());
    }

    return user;
  }
}
