import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class ToggleUserStatusDto {
  @ApiProperty({
    required: false,
    description: 'Explicit value. Omit to toggle the current status.',
  })
  @IsOptional()
  @IsBoolean({ message: i18nValidationMessage('validation.IS_ACTIVE_TYPE') })
  isActive?: boolean;
}
