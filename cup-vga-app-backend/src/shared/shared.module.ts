import { Global, Module } from '@nestjs/common';
import { BcryptService, OtpService, SmsService } from './providers';

@Global()
@Module({
  providers: [BcryptService, OtpService, SmsService],
  exports: [BcryptService, OtpService, SmsService],
})
export class SharedModule {}
