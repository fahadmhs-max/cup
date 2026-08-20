import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database';
import { AdminBannersController } from './admin-banners.controller';
import { AdminBannersService } from './admin-banners.service';
import { BannerDocument, BannerSchema } from './models/banner.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: BannerDocument.name, schema: BannerSchema },
    ]),
  ],
  controllers: [AdminBannersController],
  providers: [AdminBannersService],
  exports: [AdminBannersService],
})
export class AdminBannersModule {}
