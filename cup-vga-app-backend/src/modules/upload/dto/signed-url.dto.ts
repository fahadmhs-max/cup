import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class SignedUrlDto {
  @ApiProperty({
    example: 'documents/8f1c2a3b-4d5e-6789-0abc-def012345678.pdf',
    description:
      'The stored S3 object key to generate a fresh presigned URL for.',
  })
  @IsString({ message: i18nValidationMessage('upload.KEY_REQUIRED') })
  @IsNotEmpty({ message: i18nValidationMessage('upload.KEY_REQUIRED') })
  @MaxLength(2048, { message: i18nValidationMessage('upload.KEY_REQUIRED') })
  key: string;
}
