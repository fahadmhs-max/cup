import { Module } from '@nestjs/common';
import { AdminBannersModule } from '../admin/banners/admin-banners.module';
import { BannerController } from './banner.controller';

@Module({
  imports: [AdminBannersModule],
  controllers: [BannerController],
})
export class BannerModule {}
