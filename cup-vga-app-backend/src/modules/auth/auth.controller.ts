import {
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { I18nContext } from 'nestjs-i18n';
import { AuthService } from './auth.service';
import { CurrentUser, Public } from './decorators';
import { OtpPurpose } from './enums';
import { UserDocument } from '../user/models/user.schema';
import { RefreshTokenGuard, VerificationTokenGuard } from './guards';
import {
  ForgotPasswordDto,
  RefreshTokenDto,
  ResendOtpDto,
  ResetPasswordDto,
  SetPasswordDto,
  SignInDto,
  SignUpDto,
  VerifyOtpDto,
} from './dto';
import { AUTH_KEYS } from './constants';
import type {
  RefreshTokenPrincipal,
  VerificationPrincipal,
} from './interfaces';

@ApiTags('Auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create account and send OTP.' })
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with email or phone + password.' })
  signIn(@Body() dto: SignInDto) {
    return this.authService.signIn(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify OTP and exchange for a verification token.',
  })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend OTP for the given purpose.' })
  resendOtp(@Body() dto: ResendOtpDto) {
    return this.authService.resendOtp(dto);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start password reset by sending an OTP.' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @UseGuards(VerificationTokenGuard)
  @Post('set-password')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Set password after signup OTP verification.',
    description: 'Bearer = verificationToken from POST /auth/verify-otp.',
  })
  setPassword(
    @CurrentUser() principal: VerificationPrincipal,
    @Body() dto: SetPasswordDto,
  ) {
    this.assertPurpose(principal, OtpPurpose.SIGNUP);
    return this.authService.setPasswordAfterSignup(principal.user, dto);
  }

  @Public()
  @UseGuards(VerificationTokenGuard)
  @Post('reset-password')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset password after forgot-password OTP verification.',
    description: 'Bearer = verificationToken from POST /auth/verify-otp.',
  })
  resetPassword(
    @CurrentUser() principal: VerificationPrincipal,
    @Body() dto: ResetPasswordDto,
  ) {
    this.assertPurpose(principal, OtpPurpose.RESET);
    return this.authService.resetPassword(principal.user, dto);
  }

  @Public()
  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate refresh token and issue new access token.' })
  refresh(
    @Body() _dto: RefreshTokenDto,
    @CurrentUser() principal: RefreshTokenPrincipal,
  ) {
    return this.authService.refresh(principal.user);
  }

  @Post('logout')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Invalidate stored refresh token.' })
  logout(@CurrentUser() user: UserDocument) {
    return this.authService.logout(user);
  }

  private assertPurpose(
    principal: VerificationPrincipal,
    expected: OtpPurpose,
  ): void {
    if (principal?.purpose !== expected) {
      const message =
        I18nContext.current()?.t(AUTH_KEYS.VERIFICATION_PURPOSE_MISMATCH, {
          args: { expected },
        }) ?? AUTH_KEYS.VERIFICATION_PURPOSE_MISMATCH;
      throw new ForbiddenException(message);
    }
  }
}
