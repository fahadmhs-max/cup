import { Module } from '@nestjs/common';
import { RestaurantModule } from '../restaurant/restaurant.module';
import { OfferModule } from '../offer/offer.module';
import { CategoryModule } from '../category/category.module';
import { FavoriteModule } from '../favorite/favorite.module';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  imports: [RestaurantModule, OfferModule, CategoryModule, FavoriteModule],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
