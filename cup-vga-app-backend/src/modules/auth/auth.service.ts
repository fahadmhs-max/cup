import { createHmac, randomUUID } from 'crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { I18nContext } from 'nestjs-i18n';
import { Types } from 'mongoose';
import { BcryptService, OtpService, SmsService } from '../../shared/providers';
import { UserService } from '../user/user.service';
import { UserDocument } from '../user/models/user.schema';
import { OtpPurpose, TokenType } from './enums';
import {
  ForgotPasswordDto,
  IdentifierDto,
  ResendOtpDto,
  ResetPasswordDto,
  SetPasswordDto,
  SignInDto,
  SignUpDto,
  VerifyOtpDto,
} from './dto';
import { AUTH_KEYS } from './constants';
import { AuthTokens } from './interfaces';
import { PublicUser } from '../user/interfaces';
import { buildOtpKey, extractIdentifier } from './utils';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly bcryptService: BcryptService,
    private readonly otpService: OtpService,
    private readonly smsService: SmsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signUp(dto: SignUpDto): Promise<{ otp?: string; identifier: string }> {
    const identifier = extractIdentifier(dto);

    const existing = dto.email
      ? await this.userService.findByEmail(dto.email)
      : await this.userService.findByPhone(dto.phoneNo!);

    if (existing) {
      if (existing.isVerified) {
        throw new ConflictException(this.t(AUTH_KEYS.ACCOUNT_EXISTS));
      }

      await this.userService.updateById(existing._id, {
        fullName: dto.fullName,
        countryCode: dto.countryCode,
      });
    } else {
      await this.userService.create({
        fullName: dto.fullName,
        email: dto.email,
        phoneNo: dto.phoneNo,
        countryCode: dto.countryCode,
        isVerified: false,
      });
    }

    const otp = this.otpService.generate(
      buildOtpKey(identifier, OtpPurpose.SIGNUP),
    );

    await this.deliverOtp(dto.phoneNo, dto.countryCode, otp);

    return { otp: this.exposeOtp(otp), identifier };
  }

  async signIn(
    dto: SignInDto,
  ): Promise<{ tokens: AuthTokens; user: PublicUser }> {
    const user = await this.findVerifiedUserBySecrets(dto);

    if (!user.password || !user.isVerified) {
      throw new UnauthorizedException(this.t(AUTH_KEYS.INVALID_CREDENTIALS));
    }

    if (!user.isActive) {
      throw new UnauthorizedException(this.t(AUTH_KEYS.ACCOUNT_DISABLED));
    }

    const matches = await this.bcryptService.compare(
      dto.password,
      user.password,
    );

    if (!matches) {
      throw new UnauthorizedException(this.t(AUTH_KEYS.INVALID_CREDENTIALS));
    }

    const tokens = await this.issueAuthTokens(user._id);

    return { tokens, user: this.userService.toPublic(user) };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{ verificationToken: string }> {
    const identifier = extractIdentifier(dto);
    const user = await this.findUserByIdentifier(dto);

    if (!user) {
      throw new BadRequestException(this.t(AUTH_KEYS.INVALID_OTP));
    }

    if (dto.purpose === OtpPurpose.RESET && !user.isVerified) {
      throw new BadRequestException(this.t(AUTH_KEYS.ACCOUNT_NOT_REGISTERED));
    }

    const isValid = this.otpService.verify(
      buildOtpKey(identifier, dto.purpose),
      dto.otp,
    );

    if (!isValid) {
      throw new BadRequestException(this.t(AUTH_KEYS.INVALID_OR_EXPIRED_OTP));
    }

    const verificationToken = await this.signVerificationToken(
      user._id,
      dto.purpose,
    );

    return { verificationToken };
  }

  async resendOtp(
    dto: ResendOtpDto,
  ): Promise<{ otp?: string; identifier: string }> {
    const identifier = extractIdentifier(dto);
    const user = await this.findUserByIdentifier(dto);

    if (!user) {
      throw new BadRequestException(this.t(AUTH_KEYS.ACCOUNT_NOT_FOUND));
    }

    if (dto.purpose === OtpPurpose.RESET && !user.isVerified) {
      throw new BadRequestException(this.t(AUTH_KEYS.ACCOUNT_NOT_REGISTERED));
    }

    const otp = this.otpService.generate(buildOtpKey(identifier, dto.purpose));

    await this.deliverOtp(
      dto.phoneNo,
      dto.countryCode ?? user.countryCode,
      otp,
    );

    return { otp: this.exposeOtp(otp), identifier };
  }

  async setPasswordAfterSignup(
    user: UserDocument,
    dto: SetPasswordDto,
  ): Promise<{ tokens: AuthTokens; user: PublicUser }> {
    const current = await this.userService.findOneWithSecrets({
      _id: user._id,
    });

    if (current?.password) {
      throw new BadRequestException(this.t(AUTH_KEYS.PASSWORD_ALREADY_SET));
    }

    const passwordHash = await this.bcryptService.hash(dto.password);
    const updated = await this.userService.updateById(user._id, {
      password: passwordHash,
      isVerified: true,
    });

    if (!updated) {
      throw new UnauthorizedException(this.t(AUTH_KEYS.USER_NO_LONGER_EXISTS));
    }

    const tokens = await this.issueAuthTokens(updated._id);
    return { tokens, user: this.userService.toPublic(updated) };
  }

  async resetPassword(
    user: UserDocument,
    dto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    const passwordHash = await this.bcryptService.hash(dto.password);

    await this.userService.updateById(user._id, {
      password: passwordHash,
      $unset: { refreshTokenHash: '' },
    });

    return { message: this.t(AUTH_KEYS.PASSWORD_UPDATED) };
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
  ): Promise<{ message: string; otp?: string; identifier?: string }> {
    const identifier = extractIdentifier(dto);
    const user = await this.findUserByIdentifier(dto);

    if (!user || !user.isVerified) {
      return { message: this.t(AUTH_KEYS.OTP_SENT_IF_EXISTS) };
    }

    const otp = this.otpService.generate(
      buildOtpKey(identifier, OtpPurpose.RESET),
    );

    await this.deliverOtp(
      dto.phoneNo,
      dto.countryCode ?? user.countryCode,
      otp,
    );

    return {
      message: this.t(AUTH_KEYS.OTP_SENT_IF_EXISTS),
      otp: this.exposeOtp(otp),
      identifier,
    };
  }

  async refresh(user: UserDocument): Promise<{ tokens: AuthTokens }> {
    const tokens = await this.issueAuthTokens(user._id);
    return { tokens };
  }

  async logout(user: UserDocument): Promise<{ message: string }> {
    await this.userService.updateById(user._id, {
      $unset: { refreshTokenHash: '' },
    });

    return { message: this.t(AUTH_KEYS.SIGNED_OUT) };
  }

  private t(key: string, args?: Record<string, unknown>): string {
    return I18nContext.current()?.t(key, { args }) ?? key;
  }

  /**
   * Deliver an OTP over the available channel. Today only phone (SMS) is wired;
   * email delivery is a no-op until an SMTP provider is configured. Best-effort:
   * the SMS service never throws, so a delivery failure won't break the flow
   * (the OTP can still be surfaced via {@link exposeOtp} during rollout).
   */
  private async deliverOtp(
    phoneNo: string | undefined,
    countryCode: string | undefined,
    otp: string,
  ): Promise<void> {
    if (!phoneNo) return;
    await this.smsService.sendOtp(phoneNo, countryCode, otp);
  }

  /**
   * Return the OTP only while `SMS_DEBUG_RETURN_OTP` is on, so clients can keep
   * testing before SMS/email delivery is verified. Disable in production.
   */
  private exposeOtp(otp: string): string | undefined {
    return this.configService.get<boolean>('SMS_DEBUG_RETURN_OTP')
      ? otp
      : undefined;
  }

  private async issueAuthTokens(userId: Types.ObjectId): Promise<AuthTokens> {
    const sub = userId.toString();

    const accessToken = await this.jwtService.signAsync(
      { sub, type: TokenType.ACCESS, jti: randomUUID() },
      this.jwtOptions('JWT_ACCESS_SECRET', 'JWT_ACCESS_TTL'),
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub, type: TokenType.REFRESH, jti: randomUUID() },
      this.jwtOptions('JWT_REFRESH_SECRET', 'JWT_REFRESH_TTL'),
    );

    const refreshTokenHash = this.hashRefreshToken(refreshToken);
    await this.userService.updateById(userId, { refreshTokenHash });

    return { accessToken, refreshToken };
  }

  hashRefreshToken(token: string): string {
    const appSecret = this.configService.get<string>('APP_SECRET')!;
    return createHmac('sha256', appSecret).update(token).digest('hex');
  }

  private signVerificationToken(
    userId: Types.ObjectId,
    purpose: OtpPurpose,
  ): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: userId.toString(),
        type: TokenType.VERIFICATION,
        purpose,
        jti: randomUUID(),
      },
      this.jwtOptions('JWT_VERIFICATION_SECRET', 'JWT_VERIFICATION_TTL'),
    );
  }

  private jwtOptions(secretKey: string, ttlKey: string) {
    return {
      secret: this.configService.get<string>(secretKey)!,
      expiresIn: this.configService.get<string>(ttlKey)! as unknown as number,
    };
  }

  private findUserByIdentifier(
    dto: IdentifierDto,
  ): Promise<UserDocument | null> {
    if (dto.email) {
      return this.userService.findByEmail(dto.email);
    }

    return this.userService.findByPhone(dto.phoneNo!);
  }

  private async findVerifiedUserBySecrets(
    dto: IdentifierDto,
  ): Promise<UserDocument> {
    const filter = dto.email
      ? { email: dto.email.toLowerCase() }
      : { phoneNo: dto.phoneNo };

    const user = await this.userService.findOneWithSecrets(filter);

    if (!user) {
      throw new UnauthorizedException(this.t(AUTH_KEYS.INVALID_CREDENTIALS));
    }

    return user;
  }
}
