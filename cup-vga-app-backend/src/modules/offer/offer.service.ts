import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { OnEvent } from '@nestjs/event-emitter';
import { Model, QueryFilter, Types, UpdateQuery } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { RestaurantService } from '../restaurant/restaurant.service';
import {
  RESTAURANT_EVENTS,
  type RestaurantDeletedEvent,
} from '../restaurant/events';
import { OfferDocument } from './models/offer.schema';
import {
  CreateOfferDto,
  DiscoverOffersDto,
  FilterOfferDto,
  HappyHourDto,
  UpdateOfferDto,
} from './dto';
import { OfferSummary, PublicOffer } from './interfaces';
import { OfferRestaurantRef } from '../restaurant/interfaces';
import { OFFER_KEYS } from './constants';
import { EffectiveOfferStatus, OfferStatus } from './enums';
import {
  METADATA_CONSTRUCTOR,
  PAGINATION_CONSTRUCTOR,
} from '../../shared/helpers/pagination.helper';
import { escapeRegex } from '../../shared/helpers/regex.helper';
import { IPaginationMeta } from '../../shared/types';

@Injectable()
export class OfferService {
  private readonly logger = new Logger(OfferService.name);

  constructor(
    @InjectModel(OfferDocument.name)
    private readonly offerModel: Model<OfferDocument>,
    private readonly restaurantService: RestaurantService,
  ) {}

  @OnEvent(RESTAURANT_EVENTS.DELETED)
  async onRestaurantDeleted({
    restaurantId,
  }: RestaurantDeletedEvent): Promise<void> {
    const { deletedCount } = await this.offerModel
      .deleteMany({ restaurantId: new Types.ObjectId(restaurantId) })
      .exec();

    if (deletedCount) {
      this.logger.log(
        `Removed ${deletedCount} offer(s) for deleted restaurant ${restaurantId}.`,
      );
    }
  }

  async createForOwner(
    ownerId: Types.ObjectId,
    dto: CreateOfferDto,
  ): Promise<PublicOffer> {
    const restaurantId = await this.resolveRestaurantId(ownerId);

    this.validateDateRange(dto.startDate, dto.endDate);
    this.validateHappyHour(dto.happyHour);

    const discount = this.resolveDiscount(dto.isFree, dto.discount);

    const created = await this.offerModel.create({
      restaurantId,
      title: dto.title,
      description: dto.description,
      images: dto.images ?? [],
      isFree: dto.isFree,
      discount,
      startDate: dto.startDate,
      endDate: dto.endDate,
      happyHour: {
        startTime: dto.happyHour.startTime,
        endTime: dto.happyHour.endTime,
      },
      status: dto.status ?? OfferStatus.ACTIVE,
    });

    return this.toPublic(created, await this.refFor(restaurantId));
  }

  async findAllForOwner(
    ownerId: Types.ObjectId,
    filter: FilterOfferDto,
  ): Promise<{ data: PublicOffer[]; meta: IPaginationMeta }> {
    const { page, limit, status } = filter;
    const restaurantId = await this.resolveRestaurantId(ownerId);

    const conditions: QueryFilter<OfferDocument> = { restaurantId };

    if (status) {
      conditions.status = status;
    }

    const query = this.offerModel.find(conditions).sort({ createdAt: -1 });
    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
      this.offerModel.countDocuments(conditions).exec(),
    ]);

    const ref = await this.refFor(restaurantId);

    return {
      data: items.map((item) => this.toPublic(item, ref)),
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  async findActiveByRestaurant(restaurantId: string): Promise<PublicOffer[]> {
    const offers = await this.offerModel
      .find({
        restaurantId: new Types.ObjectId(restaurantId),
        status: OfferStatus.ACTIVE,
      })
      .sort({ createdAt: -1 })
      .exec();

    const ref = await this.refFor(restaurantId);

    return offers.map((offer) => this.toPublic(offer, ref));
  }

  async discover(
    dto: DiscoverOffersDto,
  ): Promise<{ data: PublicOffer[]; meta: IPaginationMeta }> {
    const { page, limit, search, categoryId, lat, lng, radiusKm } = dto;
    const now = new Date();

    const restaurantIds = await this.restaurantService.findLivePublicIds({
      categoryId,
      lat,
      lng,
      radiusKm,
    });

    const conditions: QueryFilter<OfferDocument> = {
      restaurantId: { $in: restaurantIds },
      status: OfferStatus.ACTIVE,
      startDate: { $lte: now },
      endDate: { $gte: now },
    };

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      conditions.$or = [{ title: regex }, { description: regex }];
    }

    const query = this.offerModel.find(conditions).sort({ createdAt: -1 });
    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
      this.offerModel.countDocuments(conditions).exec(),
    ]);

    const refs = await this.restaurantService.offerRefByIds(
      items.map((item) => item.restaurantId.toString()),
    );

    return {
      data: items.map((item) =>
        this.toPublic(item, refs[item.restaurantId.toString()]),
      ),
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  async summariesByRestaurant(restaurantId: string): Promise<OfferSummary[]> {
    const offers = await this.offerModel
      .find({ restaurantId: new Types.ObjectId(restaurantId) })
      .sort({ createdAt: -1 })
      .exec();

    return offers.map((offer) => this.toSummary(offer));
  }

  async summariesByRestaurantIds(
    restaurantIds: string[],
  ): Promise<Record<string, OfferSummary[]>> {
    if (!restaurantIds.length) return {};

    const objectIds = restaurantIds.map((id) => new Types.ObjectId(id));
    const offers = await this.offerModel
      .find({ restaurantId: { $in: objectIds } })
      .sort({ createdAt: -1 })
      .exec();

    const grouped: Record<string, OfferSummary[]> = {};
    for (const offer of offers) {
      const key = offer.restaurantId.toString();
      (grouped[key] ??= []).push(this.toSummary(offer));
    }

    return grouped;
  }

  async activeCountsByRestaurantIds(
    restaurantIds: string[],
  ): Promise<Record<string, number>> {
    if (!restaurantIds.length) return {};

    const now = new Date();
    const objectIds = restaurantIds
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const rows = await this.offerModel.aggregate<{
      _id: Types.ObjectId;
      count: number;
    }>([
      {
        $match: {
          restaurantId: { $in: objectIds },
          status: OfferStatus.ACTIVE,
          startDate: { $lte: now },
          endDate: { $gte: now },
        },
      },
      { $group: { _id: '$restaurantId', count: { $sum: 1 } } },
    ]);

    const map: Record<string, number> = {};
    for (const row of rows) {
      map[row._id.toString()] = row.count;
    }

    return map;
  }

  private toSummary(offer: OfferDocument): OfferSummary {
    return {
      id: offer._id.toString(),
      title: offer.title,
      description: offer.description,
      discountLabel: offer.isFree ? 'Free' : `${offer.discount ?? 0}%`,
      isActive: offer.status === OfferStatus.ACTIVE,
    };
  }

  async findOneForOwner(
    ownerId: Types.ObjectId,
    id: string,
  ): Promise<PublicOffer> {
    const offer = await this.findOwnedOrFail(ownerId, id);
    return this.toPublic(offer, await this.refFor(offer.restaurantId));
  }

  async updateForOwner(
    ownerId: Types.ObjectId,
    id: string,
    dto: UpdateOfferDto,
  ): Promise<PublicOffer> {
    const offer = await this.findOwnedOrFail(ownerId, id);

    const update: UpdateQuery<OfferDocument> = {};

    if (dto.title !== undefined) update.title = dto.title;
    if (dto.description !== undefined) update.description = dto.description;
    if (dto.images !== undefined) update.images = dto.images;
    if (dto.status !== undefined) update.status = dto.status;

    if (dto.startDate !== undefined || dto.endDate !== undefined) {
      const startDate = dto.startDate ?? offer.startDate;
      const endDate = dto.endDate ?? offer.endDate;

      this.validateDateRange(startDate, endDate);

      if (dto.startDate !== undefined) update.startDate = dto.startDate;
      if (dto.endDate !== undefined) update.endDate = dto.endDate;
    }

    if (dto.happyHour !== undefined) {
      this.validateHappyHour(dto.happyHour);
      update.happyHour = {
        startTime: dto.happyHour.startTime,
        endTime: dto.happyHour.endTime,
      };
    }

    if (dto.isFree !== undefined || dto.discount !== undefined) {
      const isFree = dto.isFree ?? offer.isFree;
      const discount = this.resolveDiscount(
        isFree,
        dto.discount ?? offer.discount ?? undefined,
      );

      update.isFree = isFree;
      update.discount = discount;
    }

    if (Object.keys(update).length === 0) {
      throw new BadRequestException(this.t(OFFER_KEYS.AT_LEAST_ONE));
    }

    const updated = await this.offerModel
      .findOneAndUpdate({ _id: offer._id }, update, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(OFFER_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated, await this.refFor(updated.restaurantId));
  }

  async toggleStatusForOwner(
    ownerId: Types.ObjectId,
    id: string,
  ): Promise<PublicOffer> {
    const offer = await this.findOwnedOrFail(ownerId, id);

    const next =
      offer.status === OfferStatus.ACTIVE
        ? OfferStatus.INACTIVE
        : OfferStatus.ACTIVE;

    const updated = await this.offerModel
      .findOneAndUpdate({ _id: offer._id }, { status: next }, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(OFFER_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated, await this.refFor(updated.restaurantId));
  }

  async removeForOwner(
    ownerId: Types.ObjectId,
    id: string,
  ): Promise<{ id: string }> {
    const offer = await this.findOwnedOrFail(ownerId, id);

    const deleted = await this.offerModel
      .findOneAndDelete({ _id: offer._id })
      .exec();

    if (!deleted) {
      throw new NotFoundException(this.t(OFFER_KEYS.NOT_FOUND));
    }

    return { id: deleted._id.toString() };
  }

  private async resolveRestaurantId(
    ownerId: Types.ObjectId,
  ): Promise<Types.ObjectId> {
    const restaurantId =
      await this.restaurantService.findRestaurantIdByOwner(ownerId);

    if (!restaurantId) {
      throw new BadRequestException(this.t(OFFER_KEYS.RESTAURANT_REQUIRED));
    }

    return restaurantId;
  }

  private async findOwnedOrFail(
    ownerId: Types.ObjectId,
    id: string,
  ): Promise<OfferDocument> {
    this.assertObjectId(id);
    const restaurantId = await this.resolveRestaurantId(ownerId);

    const offer = await this.offerModel
      .findOne({ _id: id, restaurantId })
      .exec();

    if (!offer) {
      throw new NotFoundException(this.t(OFFER_KEYS.NOT_FOUND));
    }

    return offer;
  }

  private resolveDiscount(
    isFree: boolean,
    discount: number | undefined,
  ): number | null {
    if (isFree) {
      return null;
    }

    if (discount === undefined || discount === null) {
      throw new BadRequestException(this.t(OFFER_KEYS.DISCOUNT_REQUIRED));
    }

    return discount;
  }

  private validateDateRange(startDate: Date, endDate: Date): void {
    if (endDate.getTime() < startDate.getTime()) {
      throw new BadRequestException(this.t(OFFER_KEYS.DATE_RANGE_INVALID));
    }
  }

  private validateHappyHour(happyHour: HappyHourDto): void {
    if (
      this.toMinutes(happyHour.endTime) <= this.toMinutes(happyHour.startTime)
    ) {
      throw new BadRequestException(
        this.t(OFFER_KEYS.HAPPY_HOUR_RANGE_INVALID),
      );
    }
  }

  private toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(OFFER_KEYS.INVALID_ID));
    }
  }

  private toPublic(
    offer: OfferDocument,
    ref?: OfferRestaurantRef,
  ): PublicOffer {
    return {
      id: offer._id.toString(),
      restaurantId: offer.restaurantId.toString(),
      restaurant: ref,
      title: offer.title,
      description: offer.description,
      images: offer.images,
      isFree: offer.isFree,
      discount: offer.discount ?? undefined,
      startDate: offer.startDate,
      endDate: offer.endDate,
      happyHour: {
        startTime: offer.happyHour.startTime,
        endTime: offer.happyHour.endTime,
      },
      latitude: ref?.latitude ?? null,
      longitude: ref?.longitude ?? null,
      status: this.deriveStatus(offer),
      createdAt: offer.createdAt,
      updatedAt: offer.updatedAt,
    };
  }

  private deriveStatus(offer: OfferDocument): EffectiveOfferStatus {
    if (offer.status === OfferStatus.INACTIVE) {
      return EffectiveOfferStatus.INACTIVE;
    }

    const now = Date.now();

    if (offer.startDate.getTime() > now) {
      return EffectiveOfferStatus.SCHEDULED;
    }

    if (offer.endDate.getTime() < now) {
      return EffectiveOfferStatus.EXPIRED;
    }

    return EffectiveOfferStatus.ACTIVE;
  }

  private async refFor(
    restaurantId: Types.ObjectId | string,
  ): Promise<OfferRestaurantRef | undefined> {
    const id = restaurantId.toString();
    const map = await this.restaurantService.offerRefByIds([id]);
    return map[id];
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
