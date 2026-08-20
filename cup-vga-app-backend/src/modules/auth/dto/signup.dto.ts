import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IdentifierDto } from './identifier.dto';

export class SignUpDto extends IdentifierDto {
  @ApiProperty({ example: 'Hammad Umar' })
  @IsString({ message: i18nValidationMessage('validation.FULL_NAME_TYPE') })
  @MinLength(2, { message: i18nValidationMessage('validation.FULL_NAME_MIN') })
  @MaxLength(80, { message: i18nValidationMessage('validation.FULL_NAME_MAX') })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;
}
