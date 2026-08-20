import { Global, Module } from '@nestjs/common';
import { S3Service } from './s3.service';

/**
 * Provides the S3-backed file storage service application-wide. Global so any
 * feature module can inject `S3Service` without re-importing.
 */
@Global()
@Module({
  providers: [S3Service],
  exports: [S3Service],
})
export class StorageModule {}
