import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { RestaurantService } from '../restaurant/restaurant.service';
import { OfferService } from '../offer/offer.service';
import { CategoryService } from '../category/category.service';
import { FavoriteService } from '../favorite/favorite.service';
import { ListRestaurantsDto } from '../restaurant/dto';
import { PublicRestaurantSummary } from '../restaurant/interfaces';
import { IPaginationMeta } from '../../shared/types';
import { PublicRestaurantDetails } from './interfaces';

@Injectable()
export class CatalogService {
  constructor(
    private readonly restaurantService: RestaurantService,
    private readonly offerService: OfferService,
    private readonly categoryService: CategoryService,
    private readonly favoriteService: FavoriteService,
  ) {}

  async listRestaurants(
    dto: ListRestaurantsDto,
    userId?: Types.ObjectId,
  ): Promise<{ data: PublicRestaurantSummary[]; meta: IPaginationMeta }> {
    const { data, meta } = await this.restaurantService.findAllPublic(dto);

    const enriched = await this.enrichMany(data, userId);

    return { data: enriched, meta };
  }

  async getRestaurantDetails(
    id: string,
    userId?: Types.ObjectId,
  ): Promise<PublicRestaurantDetails> {
    const restaurant = await this.restaurantService.findPublicById(id);
    const [enriched] = await this.enrichMany([restaurant], userId);

    const offers = await this.offerService.findActiveByRestaurant(
      restaurant.id,
    );

    return { ...enriched, offers };
  }

  private async enrichMany(
    restaurants: PublicRestaurantSummary[],
    userId?: Types.ObjectId,
  ): Promise<PublicRestaurantSummary[]> {
    if (!restaurants.length) return restaurants;

    const ids = restaurants.map((r) => r.id);
    const categoryIds = restaurants.map((r) => r.categoryId);

    const [titles, offersCount, favorited] = await Promise.all([
      this.categoryService.mapTitlesByIds(categoryIds),
      this.offerService.activeCountsByRestaurantIds(ids),
      userId
        ? this.favoriteService.favoritedRestaurantIds(userId, ids)
        : Promise.resolve(new Set<string>()),
    ]);

    return restaurants.map((restaurant) => ({
      ...restaurant,
      category: {
        id: restaurant.categoryId,
        title: titles[restaurant.categoryId] ?? '',
      },
      offersCount: offersCount[restaurant.id] ?? 0,
      isFavorited: favorited.has(restaurant.id),
    }));
  }
}
