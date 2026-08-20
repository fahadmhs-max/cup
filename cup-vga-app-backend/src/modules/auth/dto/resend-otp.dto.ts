import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IdentifierDto } from './identifier.dto';
import { OtpPurpose } from '../enums';

export class ResendOtpDto extends IdentifierDto {
  @ApiProperty({ enum: OtpPurpose, example: OtpPurpose.SIGNUP })
  @IsEnum(OtpPurpose, {
    message: i18nValidationMessage('validation.PURPOSE_INVALID'),
  })
  purpose: OtpPurpose;
}
