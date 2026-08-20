import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsOptional, MinLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class AdminLoginDto {
  @ApiProperty({ example: 'admin@cup.app' })
  @IsEmail({}, { message: i18nValidationMessage('validation.EMAIL_INVALID') })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email: string;

  @ApiProperty({ example: 'admin@123' })
  @MinLength(6, {
    message: i18nValidationMessage('validation.ADMIN_PASSWORD_MIN'),
  })
  password: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean({
    message: i18nValidationMessage('validation.ADMIN_REMEMBER_ME_TYPE'),
  })
  rememberMe?: boolean;
}
