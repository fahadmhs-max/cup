import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { OnEvent } from '@nestjs/event-emitter';
import { Model, Types } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { RestaurantService } from '../restaurant/restaurant.service';
import { RestaurantDocument } from '../restaurant/models/restaurant.schema';
import {
  RESTAURANT_EVENTS,
  type RestaurantDeletedEvent,
} from '../restaurant/events';
import { FavoriteDocument } from './models/favorite.schema';
import { PublicFavorite, PublicFavoriteRestaurant } from './interfaces';
import { FAVORITE_KEYS } from './constants';
import { PaginationDto } from '../../shared/dto';
import {
  METADATA_CONSTRUCTOR,
  PAGINATION_CONSTRUCTOR,
} from '../../shared/helpers/pagination.helper';
import { IPaginationMeta } from '../../shared/types';

@Injectable()
export class FavoriteService {
  private readonly logger = new Logger(FavoriteService.name);

  constructor(
    @InjectModel(FavoriteDocument.name)
    private readonly favoriteModel: Model<FavoriteDocument>,
    private readonly restaurantService: RestaurantService,
  ) {}

  @OnEvent(RESTAURANT_EVENTS.DELETED)
  async onRestaurantDeleted({
    restaurantId,
  }: RestaurantDeletedEvent): Promise<void> {
    const { deletedCount } = await this.favoriteModel
      .deleteMany({ restaurantId: new Types.ObjectId(restaurantId) })
      .exec();

    if (deletedCount) {
      this.logger.log(
        `Removed ${deletedCount} favorite(s) for deleted restaurant ${restaurantId}.`,
      );
    }
  }

  async addForUser(
    userId: Types.ObjectId,
    restaurantId: string,
  ): Promise<PublicFavorite> {
    this.assertObjectId(restaurantId);

    const exists = await this.restaurantService.existsById(restaurantId);

    if (!exists) {
      throw new NotFoundException(this.t(FAVORITE_KEYS.RESTAURANT_NOT_FOUND));
    }

    const restaurantObjectId = new Types.ObjectId(restaurantId);

    // Idempotent: adding an already-favorited restaurant is a no-op.
    const favorite = await this.favoriteModel
      .findOneAndUpdate(
        { userId, restaurantId: restaurantObjectId },
        { $setOnInsert: { userId, restaurantId: restaurantObjectId } },
        { upsert: true, new: true },
      )
      .exec();

    return this.toPublic(favorite);
  }

  async findAllForUser(
    userId: Types.ObjectId,
    pagination: PaginationDto,
  ): Promise<{ data: PublicFavoriteRestaurant[]; meta: IPaginationMeta }> {
    const { page, limit } = pagination;

    const query = this.favoriteModel.find({ userId }).sort({ createdAt: -1 });

    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit)
        .populate<{ restaurantId: RestaurantDocument | null }>('restaurantId')
        .exec(),
      this.favoriteModel.countDocuments({ userId }).exec(),
    ]);

    const data = items
      .filter(
        (
          favorite,
        ): favorite is typeof favorite & { restaurantId: RestaurantDocument } =>
          favorite.restaurantId != null,
      )
      .map((favorite) => ({
        ...this.restaurantService.toPublicRestaurant(favorite.restaurantId),
        favoritedAt: favorite.createdAt,
      }));

    return {
      data,
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  // Subset of the given restaurant ids that the user has favorited. Used to
  // stamp `isFavorited` on public restaurant listings without N+1 queries.
  async favoritedRestaurantIds(
    userId: Types.ObjectId,
    restaurantIds: string[],
  ): Promise<Set<string>> {
    if (!restaurantIds.length) return new Set();

    const objectIds = restaurantIds
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const favorites = await this.favoriteModel
      .find({ userId, restaurantId: { $in: objectIds } })
      .select('restaurantId')
      .exec();

    return new Set(favorites.map((fav) => fav.restaurantId.toString()));
  }

  async removeForUser(
    userId: Types.ObjectId,
    restaurantId: string,
  ): Promise<{ restaurantId: string }> {
    this.assertObjectId(restaurantId);

    const deleted = await this.favoriteModel
      .findOneAndDelete({
        userId,
        restaurantId: new Types.ObjectId(restaurantId),
      })
      .exec();

    if (!deleted) {
      throw new NotFoundException(this.t(FAVORITE_KEYS.NOT_FOUND));
    }

    return { restaurantId };
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(FAVORITE_KEYS.INVALID_ID));
    }
  }

  private toPublic(favorite: FavoriteDocument): PublicFavorite {
    return {
      id: favorite._id.toString(),
      restaurantId: favorite.restaurantId.toString(),
      createdAt: favorite.createdAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
