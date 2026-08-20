import { Module } from '@nestjs/common';
import { UserModule } from '../../user/user.module';
import { RestaurantModule } from '../../restaurant/restaurant.module';
import { CategoryModule } from '../../category/category.module';
import { AdminUsersModule } from '../users/admin-users.module';
import { AdminRestaurantsModule } from '../restaurants/admin-restaurants.module';
import { AdminBannersModule } from '../banners/admin-banners.module';
import { AdminOverviewController } from './admin-overview.controller';
import { AdminOverviewService } from './admin-overview.service';

@Module({
  imports: [
    UserModule,
    RestaurantModule,
    CategoryModule,
    AdminUsersModule,
    AdminRestaurantsModule,
    AdminBannersModule,
  ],
  controllers: [AdminOverviewController],
  providers: [AdminOverviewService],
})
export class AdminOverviewModule {}
