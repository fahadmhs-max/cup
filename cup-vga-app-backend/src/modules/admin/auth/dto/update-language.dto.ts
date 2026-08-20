import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { AdminLanguage } from '../enums';

export class UpdateAdminLanguageDto {
  @ApiProperty({ enum: AdminLanguage, example: AdminLanguage.EN })
  @IsEnum(AdminLanguage, {
    message: i18nValidationMessage('validation.ADMIN_LANGUAGE_INVALID'),
  })
  language: AdminLanguage;
}
