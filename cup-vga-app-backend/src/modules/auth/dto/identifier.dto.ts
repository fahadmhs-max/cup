import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { REGEX } from '../../../shared/constants';
import { IsEmailOrPhone } from '../../../shared/decorators';

export class IdentifierDto {
  @ApiProperty({ required: false, example: 'user@example.com' })
  @ValidateIf((o: IdentifierDto) => !o.phoneNo)
  @IsEmail({}, { message: i18nValidationMessage('validation.EMAIL_INVALID') })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false, example: '98000000' })
  @ValidateIf((o: IdentifierDto) => !o.email)
  @IsString()
  @IsNotEmpty()
  @Matches(REGEX.PHONE_NO, {
    message: i18nValidationMessage('validation.PHONE_INVALID'),
  })
  @IsOptional()
  phoneNo?: string;

  @ApiProperty({ required: false, example: '+965' })
  @ValidateIf((o: IdentifierDto) => !!o.phoneNo)
  @IsString()
  @Matches(REGEX.COUNTRY_CODE, {
    message: i18nValidationMessage('validation.COUNTRY_CODE_INVALID'),
  })
  @IsOptional()
  countryCode?: string;

  @IsEmailOrPhone()
  protected readonly _identifierGuard?: unknown;
}
