import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { IdentifierDto } from './identifier.dto';

export class SignInDto extends IdentifierDto {
  @ApiProperty({ example: 'P@ssword123' })
  @IsString({ message: i18nValidationMessage('validation.PASSWORD_TYPE') })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.PASSWORD_REQUIRED'),
  })
  password: string;
}
