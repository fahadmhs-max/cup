import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UpdateAdminProfileDto {
  @ApiProperty({ example: 'Cup Admin' })
  @IsString({ message: i18nValidationMessage('validation.ADMIN_NAME_TYPE') })
  @MinLength(2, { message: i18nValidationMessage('validation.ADMIN_NAME_MIN') })
  @MaxLength(80, {
    message: i18nValidationMessage('validation.ADMIN_NAME_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;

  @ApiProperty({
    required: false,
    example: 'https://cdn.example.com/admins/avatar.png',
  })
  @IsOptional()
  @IsUrl(
    { require_protocol: true },
    { message: i18nValidationMessage('validation.ADMIN_AVATAR_INVALID') },
  )
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.ADMIN_AVATAR_MAX'),
  })
  profilePicture?: string;
}
