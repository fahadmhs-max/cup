import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { REGEX } from '../../../shared/constants';

export class UpdateProfileDto {
  @ApiProperty({ required: false, example: 'Hammad Umar' })
  @IsOptional()
  @IsString({ message: i18nValidationMessage('validation.FULL_NAME_TYPE') })
  @MinLength(2, { message: i18nValidationMessage('validation.FULL_NAME_MIN') })
  @MaxLength(80, { message: i18nValidationMessage('validation.FULL_NAME_MAX') })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName?: string;

  @ApiProperty({ required: false, example: '98000000' })
  @IsOptional()
  @IsString()
  @Matches(REGEX.PHONE_NO, {
    message: i18nValidationMessage('validation.PHONE_INVALID'),
  })
  phoneNo?: string;

  @ApiProperty({ required: false, example: '+965' })
  @IsOptional()
  @IsString()
  @Matches(REGEX.COUNTRY_CODE, {
    message: i18nValidationMessage('validation.COUNTRY_CODE_INVALID'),
  })
  countryCode?: string;

  @ApiProperty({
    required: false,
    example: 'https://cdn.example.com/users/abc.jpg',
  })
  @IsOptional()
  @IsUrl(
    { require_protocol: true },
    { message: i18nValidationMessage('validation.PROFILE_PICTURE_INVALID') },
  )
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.PROFILE_PICTURE_MAX'),
  })
  profilePicture?: string;
}
