import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { CategoryModule } from '../category/category.module';
import { RestaurantController } from './restaurant.controller';
import { RestaurantService } from './restaurant.service';
import {
  RestaurantDocument,
  RestaurantSchema,
} from './models/restaurant.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: RestaurantDocument.name, schema: RestaurantSchema },
    ]),
    CategoryModule,
  ],
  controllers: [RestaurantController],
  providers: [RestaurantService],
  exports: [RestaurantService],
})
export class RestaurantModule {}
