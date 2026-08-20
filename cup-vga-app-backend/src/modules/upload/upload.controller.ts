import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { I18nContext } from 'nestjs-i18n';
import { Public } from '../auth/decorators';
import { UserOrAdminAccessGuard } from '../../shared/guards';
import { S3Service } from '../../shared/storage';
import type {
  UploadResult,
  UploadedFile as MulterFile,
} from '../../shared/storage';
import { UploadImageDto, SignedUrlDto } from './dto';
import { UploadFolder } from './enums';
import {
  DOCUMENT_FOLDER,
  DOCUMENT_MIME_TYPES,
  IMAGE_MIME_TYPES,
  MAX_DOCUMENT_BYTES,
  MAX_IMAGE_BYTES,
  UPLOAD_KEYS,
} from './constants';

/**
 * Generic upload endpoints. The dashboard uploads a file here first, receives
 * back an S3 reference, then submits that reference on the resource form —
 * admins/vendors never type a URL by hand.
 *
 * Accepts either a customer or an admin access token. `@Public()` bypasses the
 * global customer-only guard so the combined guard can run.
 */
@ApiTags('Uploads')
@Public()
@UseGuards(UserOrAdminAccessGuard)
@ApiBearerAuth()
@Controller({ path: 'uploads', version: '1' })
export class UploadController {
  constructor(private readonly s3: S3Service) {}

  @Post('image')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Upload a public image (logo, banner, category icon, offer image, avatar). Returns { key, url }; persist the url.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        folder: { type: 'string', enum: Object.values(UploadFolder) },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(
    @UploadedFile() file: MulterFile,
    @Body() dto: UploadImageDto,
  ): Promise<UploadResult> {
    this.assertFile(file, IMAGE_MIME_TYPES, MAX_IMAGE_BYTES);
    return this.s3.uploadPublic(file, dto.folder ?? UploadFolder.MISC);
  }

  @Post('document')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Upload a private legal document (civil ID, license, registration). Returns { key, url }; persist the key — the url is a short-lived preview.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadDocument(@UploadedFile() file: MulterFile): Promise<UploadResult> {
    this.assertFile(file, DOCUMENT_MIME_TYPES, MAX_DOCUMENT_BYTES);
    return this.s3.uploadPrivate(file, DOCUMENT_FOLDER);
  }

  @Post('signed-url')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Generate a fresh short-lived presigned URL for a stored document key.',
  })
  async signedUrl(@Body() dto: SignedUrlDto): Promise<{ url: string }> {
    return { url: await this.s3.getSignedUrl(dto.key) };
  }

  private assertFile(
    file: MulterFile | undefined,
    allowedTypes: readonly string[],
    maxBytes: number,
  ): void {
    if (!file) {
      throw new BadRequestException(this.t(UPLOAD_KEYS.FILE_REQUIRED));
    }

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(this.t(UPLOAD_KEYS.INVALID_FILE_TYPE));
    }

    if (file.size > maxBytes) {
      throw new BadRequestException(this.t(UPLOAD_KEYS.FILE_TOO_LARGE));
    }
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
