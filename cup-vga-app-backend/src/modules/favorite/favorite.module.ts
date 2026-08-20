import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { RestaurantModule } from '../restaurant/restaurant.module';
import { FavoriteController } from './favorite.controller';
import { FavoriteService } from './favorite.service';
import { FavoriteDocument, FavoriteSchema } from './models/favorite.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: FavoriteDocument.name, schema: FavoriteSchema },
    ]),
    RestaurantModule,
  ],
  controllers: [FavoriteController],
  providers: [FavoriteService],
  exports: [FavoriteService],
})
export class FavoriteModule {}
