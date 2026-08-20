import { createHmac } from 'crypto';
import { OTP } from 'otplib';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OtpService {
  private digits = 6;
  private readonly period = 300;
  private readonly otp = new OTP({
    strategy: 'totp',
  });

  constructor(private readonly configService: ConfigService) {}

  setDigits(digits: number): void {
    this.digits = digits;
  }

  generate(identifier: string): string {
    return this.otp.generateSync({
      secret: this.deriveSecret(identifier),
      digits: this.digits,
      period: this.period,
    });
  }

  verify(identifier: string, token: string): boolean {
    return this.otp.verifySync({
      secret: this.deriveSecret(identifier),
      token,
      digits: this.digits,
      period: this.period,
    }).valid;
  }

  private deriveSecret(identifier: string): Uint8Array {
    const appSecret = this.configService.get<string>('APP_SECRET')!;
    return createHmac('sha256', appSecret)
      .update(identifier.toLowerCase())
      .digest();
  }
}
