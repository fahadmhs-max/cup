import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class AdminRefreshTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  @IsJWT({
    message: i18nValidationMessage('validation.ADMIN_REFRESH_TOKEN_INVALID'),
  })
  refreshToken: string;
}
