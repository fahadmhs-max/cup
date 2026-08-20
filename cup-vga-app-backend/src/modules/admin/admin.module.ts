import { Module } from '@nestjs/common';
import { AdminAuthModule } from './auth/admin-auth.module';
import { AdminUsersModule } from './users/admin-users.module';
import { AdminRestaurantsModule } from './restaurants/admin-restaurants.module';
import { AdminBannersModule } from './banners/admin-banners.module';
import { AdminContactModule } from './contact/admin-contact.module';
import { AdminOverviewModule } from './overview/admin-overview.module';

@Module({
  imports: [
    AdminAuthModule,
    AdminUsersModule,
    AdminRestaurantsModule,
    AdminBannersModule,
    AdminContactModule,
    AdminOverviewModule,
  ],
})
export class AdminModule {}
