import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdateSettingsDto {
  @ApiProperty({
    example: true,
    description: 'Whether the user wants to receive notifications.',
  })
  @IsBoolean({
    message: i18nValidationMessage('validation.NOTIFICATIONS_ENABLED_TYPE'),
  })
  notificationsEnabled: boolean;
}
