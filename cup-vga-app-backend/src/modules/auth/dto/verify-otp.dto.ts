import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, Matches } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IdentifierDto } from './identifier.dto';
import { OtpPurpose } from '../enums';
import { REGEX } from '../../../shared/constants';

export class VerifyOtpDto extends IdentifierDto {
  @ApiProperty({ example: '123456' })
  @IsString({ message: i18nValidationMessage('validation.OTP_TYPE') })
  @Matches(REGEX.OTP, {
    message: i18nValidationMessage('validation.OTP_INVALID_FORMAT'),
  })
  otp: string;

  @ApiProperty({ enum: OtpPurpose, example: OtpPurpose.SIGNUP })
  @IsEnum(OtpPurpose, {
    message: i18nValidationMessage('validation.PURPOSE_INVALID'),
  })
  purpose: OtpPurpose;
}
