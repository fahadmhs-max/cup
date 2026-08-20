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

export class UpdateCategoryDto {
  @ApiProperty({ required: false, example: 'Electronics' })
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.CATEGORY_TITLE_TYPE'),
  })
  @MinLength(2, {
    message: i18nValidationMessage('validation.CATEGORY_TITLE_MIN'),
  })
  @MaxLength(80, {
    message: i18nValidationMessage('validation.CATEGORY_TITLE_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title?: string;

  @ApiProperty({
    required: false,
    example: 'https://cdn.example.com/categories/electronics.png',
  })
  @IsOptional()
  @IsUrl(
    { require_protocol: true },
    { message: i18nValidationMessage('validation.CATEGORY_LOGO_URL_INVALID') },
  )
  @MaxLength(2048, {
    message: i18nValidationMessage('validation.CATEGORY_LOGO_URL_MAX'),
  })
  logoUrl?: string;
}
