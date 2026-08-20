import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  Validate,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { PASSWORD_RULES, REGEX } from '../../../shared/constants';
import { PasswordMatchesConstraint } from '../../../shared/decorators';

export class PasswordPairDto {
  @ApiProperty({ example: 'P@ssword123' })
  @IsString({ message: i18nValidationMessage('validation.PASSWORD_TYPE') })
  @MinLength(PASSWORD_RULES.MIN_LENGTH, {
    message: i18nValidationMessage('validation.PASSWORD_RULES'),
  })
  @MaxLength(PASSWORD_RULES.MAX_LENGTH, {
    message: i18nValidationMessage('validation.PASSWORD_RULES'),
  })
  @Matches(REGEX.PASSWORD, {
    message: i18nValidationMessage('validation.PASSWORD_RULES'),
  })
  password: string;

  @ApiProperty({ example: 'P@ssword123' })
  @IsString({ message: i18nValidationMessage('validation.PASSWORD_TYPE') })
  @ValidateIf((o: PasswordPairDto) => o.password !== undefined)
  @Validate(PasswordMatchesConstraint)
  confirmPassword: string;
}
