import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { RestaurantModule } from '../restaurant/restaurant.module';
import { OfferController } from './offer.controller';
import { OfferService } from './offer.service';
import { OfferDocument, OfferSchema } from './models/offer.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: OfferDocument.name, schema: OfferSchema },
    ]),
    RestaurantModule,
  ],
  controllers: [OfferController],
  providers: [OfferService],
  exports: [OfferService],
})
export class OfferModule {}
