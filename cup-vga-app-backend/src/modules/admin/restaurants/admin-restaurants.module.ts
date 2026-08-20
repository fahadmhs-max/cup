import { Module } from '@nestjs/common';
import { RestaurantModule } from '../../restaurant/restaurant.module';
import { OfferModule } from '../../offer/offer.module';
import { CategoryModule } from '../../category/category.module';
import { AdminRestaurantsController } from './admin-restaurants.controller';
import { AdminRestaurantsService } from './admin-restaurants.service';

@Module({
  imports: [RestaurantModule, OfferModule, CategoryModule],
  controllers: [AdminRestaurantsController],
  providers: [AdminRestaurantsService],
  exports: [AdminRestaurantsService],
})
export class AdminRestaurantsModule {}
