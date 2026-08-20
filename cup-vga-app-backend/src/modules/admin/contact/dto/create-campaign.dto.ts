import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { ContactAudience } from '../enums';

export class CreateCampaignDto {
  @ApiProperty({ example: 'New offers this week!' })
  @IsString({
    message: i18nValidationMessage('validation.CONTACT_SUBJECT_REQUIRED'),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.CONTACT_SUBJECT_REQUIRED'),
  })
  @MaxLength(200, {
    message: i18nValidationMessage('validation.CONTACT_SUBJECT_MAX'),
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  subject: string;

  @ApiProperty({ example: 'Check out the latest deals from your favorites.' })
  @IsString({
    message: i18nValidationMessage('validation.CONTACT_BODY_REQUIRED'),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.CONTACT_BODY_REQUIRED'),
  })
  body: string;

  @ApiProperty({ enum: ContactAudience, example: ContactAudience.ALL })
  @IsEnum(ContactAudience, {
    message: i18nValidationMessage('validation.CONTACT_AUDIENCE_INVALID'),
  })
  audience: ContactAudience;

  @ApiProperty({
    required: false,
    type: [String],
    description: 'Required & non-empty when audience is "selected".',
  })
  @IsOptional()
  @IsArray({
    message: i18nValidationMessage('validation.CONTACT_USER_IDS_TYPE'),
  })
  @IsMongoId({
    each: true,
    message: i18nValidationMessage('validation.CONTACT_USER_IDS_TYPE'),
  })
  userIds?: string[];
}
