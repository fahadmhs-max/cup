import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { I18nContext } from 'nestjs-i18n';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import { TokenType } from '../enums';
import { VerificationJwtPayload } from '../types/jwt-payload.type';
import { AUTH_KEYS } from '../constants';
import { VerificationPrincipal } from '../interfaces';

@Injectable()
export class VerificationTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-verification',
) {
  constructor(
    configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_VERIFICATION_SECRET')!,
    });
  }

  async validate(
    payload: VerificationJwtPayload,
  ): Promise<VerificationPrincipal> {
    if (payload?.type !== TokenType.VERIFICATION) {
      throw new UnauthorizedException(t(AUTH_KEYS.INVALID_TOKEN_TYPE));
    }

    const user = await this.userService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException(t(AUTH_KEYS.USER_NO_LONGER_EXISTS));
    }

    return { user, purpose: payload.purpose };
  }
}

function t(key: string): string {
  return I18nContext.current()?.t(key) ?? key;
}
