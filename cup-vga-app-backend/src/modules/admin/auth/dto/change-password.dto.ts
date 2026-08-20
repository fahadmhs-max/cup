import { ApiProperty } from '@nestjs/swagger';
import { MinLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class ChangeAdminPasswordDto {
  @ApiProperty({ example: 'oldP@ss1' })
  @MinLength(6, {
    message: i18nValidationMessage('validation.ADMIN_PASSWORD_MIN'),
  })
  currentPassword: string;

  @ApiProperty({ example: 'newP@ss1' })
  @MinLength(6, {
    message: i18nValidationMessage('validation.ADMIN_PASSWORD_MIN'),
  })
  newPassword: string;

  @ApiProperty({ example: 'newP@ss1' })
  @MinLength(6, {
    message: i18nValidationMessage('validation.ADMIN_PASSWORD_MIN'),
  })
  confirmPassword: string;
}
