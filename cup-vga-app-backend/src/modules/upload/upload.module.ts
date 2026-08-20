import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';

/**
 * Exposes the generic upload endpoints. `S3Service` comes from the global
 * `StorageModule`, so nothing extra needs importing here.
 */
@Module({
  controllers: [UploadController],
})
export class UploadModule {}
