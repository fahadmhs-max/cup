import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { UploadFolder } from '../enums';

export class UploadImageDto {
  @ApiProperty({
    enum: UploadFolder,
    required: false,
    default: UploadFolder.MISC,
    description: 'Logical folder the image is stored under.',
  })
  @IsOptional()
  @IsEnum(UploadFolder, {
    message: i18nValidationMessage('upload.INVALID_FOLDER'),
  })
  folder?: UploadFolder;
}
