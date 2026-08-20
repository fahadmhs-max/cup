import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Model, QueryFilter, Types, UpdateQuery } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { CategoryService } from '../category/category.service';
import { GeoPoint, RestaurantDocument } from './models/restaurant.schema';
import {
  CreateRestaurantDto,
  ListRestaurantsDto,
  OperatingHourDto,
  UpdateRestaurantDto,
} from './dto';
import {
  OfferRestaurantRef,
  PublicRestaurant,
  PublicRestaurantSummary,
  RestaurantAdminListParams,
} from './interfaces';
import { RESTAURANT_KEYS } from './constants';
import { RestaurantApprovalStatus, RestaurantStatus } from './enums';
import { RESTAURANT_EVENTS, RestaurantDeletedEvent } from './events';
import {
  METADATA_CONSTRUCTOR,
  PAGINATION_CONSTRUCTOR,
} from '../../shared/helpers/pagination.helper';
import { escapeRegex } from '../../shared/helpers/regex.helper';
import { IPaginationMeta } from '../../shared/types';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectModel(RestaurantDocument.name)
    private readonly restaurantModel: Model<RestaurantDocument>,
    private readonly categoryService: CategoryService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async createForOwner(
    ownerId: Types.ObjectId,
    dto: CreateRestaurantDto,
  ): Promise<PublicRestaurant> {
    const existing = await this.restaurantModel.exists({ ownerId }).exec();

    if (existing) {
      throw new ConflictException(this.t(RESTAURANT_KEYS.ALREADY_EXISTS));
    }

    await this.assertCategoryExists(dto.categoryId);

    if (dto.operatingHours?.length) {
      this.validateOperatingHours(dto.operatingHours);
    }

    const created = await this.restaurantModel.create({
      ownerId,
      restaurantLogoUrl: dto.restaurantLogoUrl,
      storeName: dto.storeName,
      storeDescription: dto.storeDescription,
      categoryId: new Types.ObjectId(dto.categoryId),
      phoneNumber: dto.phoneNumber,
      countryCode: dto.countryCode,
      email: dto.email,
      locationUrl: dto.locationUrl,
      address: dto.address,
      location: this.toGeoPoint(dto.latitude, dto.longitude),
      coverImages: dto.coverImages ?? [],
      priceTier: dto.priceTier,
      operatingHours: dto.operatingHours ?? [],
      civilId: dto.civilId,
      civilIdDocument: dto.civilIdDocument,
      commercialLicense: dto.commercialLicense,
      commercialLicenseDocument: dto.commercialLicenseDocument,
      businessRegistrationNumber: dto.businessRegistrationNumber,
      businessRegistrationNumberDocument:
        dto.businessRegistrationNumberDocument,
    });

    return this.toPublic(created);
  }

  async getForOwner(ownerId: Types.ObjectId): Promise<PublicRestaurant> {
    const restaurant = await this.findByOwnerOrFail(ownerId);
    return this.toPublic(restaurant);
  }

  async findAllPublic(
    dto: ListRestaurantsDto,
  ): Promise<{ data: PublicRestaurantSummary[]; meta: IPaginationMeta }> {
    const { page, limit, search, categoryId, lat, lng } = dto;

    const filter: QueryFilter<RestaurantDocument> = {
      isApproved: true,
      status: RestaurantStatus.ACTIVE,
    };

    if (categoryId) {
      filter.categoryId = new Types.ObjectId(categoryId);
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');

      filter.$or = [
        { storeName: regex },
        { storeDescription: regex },
        { address: regex },
      ];
    }

    const hasGeo = lat != null && lng != null;

    const listQuery = hasGeo
      ? this.restaurantModel.find({
          ...filter,
          location: {
            $near: { $geometry: { type: 'Point', coordinates: [lng, lat] } },
          },
        })
      : this.restaurantModel.find(filter).sort({ createdAt: -1 });

    const countFilter = hasGeo
      ? { ...filter, location: { $exists: true } }
      : filter;

    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(listQuery, page, limit).exec(),
      this.restaurantModel.countDocuments(countFilter).exec(),
    ]);

    return {
      data: items.map((item) => this.toPublicSummary(item)),
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  async findPublicById(id: string): Promise<PublicRestaurantSummary> {
    this.assertObjectId(id);

    const restaurant = await this.restaurantModel
      .findOne({
        _id: id,
        isApproved: true,
        status: RestaurantStatus.ACTIVE,
      })
      .exec();

    if (!restaurant) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    return this.toPublicSummary(restaurant);
  }

  async adminPaginate(
    params: RestaurantAdminListParams,
  ): Promise<{ items: RestaurantDocument[]; count: number }> {
    const { page, limit, search, approvalStatus, status, categoryId } = params;

    const filter: QueryFilter<RestaurantDocument> = {};

    if (approvalStatus) filter.approvalStatus = approvalStatus;
    if (status) filter.status = status;
    if (categoryId && Types.ObjectId.isValid(categoryId)) {
      filter.categoryId = new Types.ObjectId(categoryId);
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ storeName: regex }, { email: regex }];
    }

    const query = this.restaurantModel.find(filter).sort({ createdAt: -1 });
    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
      this.restaurantModel.countDocuments(filter).exec(),
    ]);

    return { items, count };
  }

  async adminFindByIdOrFail(id: string): Promise<RestaurantDocument> {
    this.assertObjectId(id);

    const restaurant = await this.restaurantModel.findById(id).exec();
    if (!restaurant) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    return restaurant;
  }

  async adminListPending(limit: number): Promise<RestaurantDocument[]> {
    return this.restaurantModel
      .find({ approvalStatus: RestaurantApprovalStatus.PENDING })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  countByApproval(approvalStatus: RestaurantApprovalStatus): Promise<number> {
    return this.restaurantModel.countDocuments({ approvalStatus }).exec();
  }

  countAll(): Promise<number> {
    return this.restaurantModel.countDocuments().exec();
  }

  countCreatedBetween(start: Date, end: Date): Promise<number> {
    return this.restaurantModel
      .countDocuments({ createdAt: { $gte: start, $lt: end } })
      .exec();
  }

  async adminSetApproval(
    id: string,
    approvalStatus: RestaurantApprovalStatus,
    rejectionReason?: string,
  ): Promise<RestaurantDocument> {
    this.assertObjectId(id);

    const update: UpdateQuery<RestaurantDocument> = {
      approvalStatus,
      isApproved: approvalStatus === RestaurantApprovalStatus.APPROVED,
    };

    if (approvalStatus === RestaurantApprovalStatus.REJECTED) {
      update.rejectionReason = rejectionReason;
    } else {
      update.$unset = { rejectionReason: '' };
    }

    const updated = await this.restaurantModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    return updated;
  }

  async findRestaurantIdByOwner(
    ownerId: Types.ObjectId,
  ): Promise<Types.ObjectId | null> {
    const restaurant = await this.restaurantModel
      .findOne({ ownerId })
      .select('_id')
      .exec();

    return restaurant ? restaurant._id : null;
  }

  async existsById(id: string | Types.ObjectId): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const found = await this.restaurantModel.exists({ _id: id }).exec();
    return found !== null;
  }

  toPublicRestaurant(restaurant: RestaurantDocument): PublicRestaurant {
    return this.toPublic(restaurant);
  }

  async updateForOwner(
    ownerId: Types.ObjectId,
    dto: UpdateRestaurantDto,
  ): Promise<PublicRestaurant> {
    const update: UpdateQuery<RestaurantDocument> = {};

    const assignIfDefined = <K extends keyof UpdateRestaurantDto>(key: K) => {
      if (dto[key] !== undefined) {
        (update as Record<string, unknown>)[key as string] = dto[key];
      }
    };

    assignIfDefined('restaurantLogoUrl');
    assignIfDefined('storeName');
    assignIfDefined('storeDescription');
    assignIfDefined('phoneNumber');
    assignIfDefined('countryCode');
    assignIfDefined('email');
    assignIfDefined('locationUrl');
    assignIfDefined('address');
    assignIfDefined('coverImages');
    assignIfDefined('priceTier');
    assignIfDefined('civilId');
    assignIfDefined('civilIdDocument');
    assignIfDefined('commercialLicense');
    assignIfDefined('commercialLicenseDocument');
    assignIfDefined('businessRegistrationNumber');
    assignIfDefined('businessRegistrationNumberDocument');

    if (dto.categoryId !== undefined) {
      await this.assertCategoryExists(dto.categoryId);
      update.categoryId = new Types.ObjectId(dto.categoryId);
    }

    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      const current = await this.findByOwnerOrFail(ownerId);
      const [curLng, curLat] = current.location?.coordinates ?? [0, 0];

      update.location = this.toGeoPoint(
        dto.latitude ?? curLat,
        dto.longitude ?? curLng,
      );
    }

    if (dto.operatingHours !== undefined) {
      if (dto.operatingHours.length) {
        this.validateOperatingHours(dto.operatingHours);
      }

      update.operatingHours = dto.operatingHours;
    }

    if (Object.keys(update).length === 0) {
      throw new BadRequestException(this.t(RESTAURANT_KEYS.AT_LEAST_ONE));
    }

    const updated = await this.restaurantModel
      .findOneAndUpdate({ ownerId }, update, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated);
  }

  async toggleStatusForOwner(
    ownerId: Types.ObjectId,
  ): Promise<PublicRestaurant> {
    const current = await this.findByOwnerOrFail(ownerId);

    const next =
      current.status === RestaurantStatus.ACTIVE
        ? RestaurantStatus.INACTIVE
        : RestaurantStatus.ACTIVE;

    const updated = await this.restaurantModel
      .findOneAndUpdate({ ownerId }, { status: next }, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated);
  }

  async removeForOwner(ownerId: Types.ObjectId): Promise<{ id: string }> {
    const deleted = await this.restaurantModel
      .findOneAndDelete({ ownerId })
      .exec();

    if (!deleted) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    const restaurantId = deleted._id.toString();

    this.eventEmitter.emit(RESTAURANT_EVENTS.DELETED, {
      restaurantId,
    } satisfies RestaurantDeletedEvent);

    return { id: restaurantId };
  }

  private async findByOwnerOrFail(
    ownerId: Types.ObjectId,
  ): Promise<RestaurantDocument> {
    const restaurant = await this.restaurantModel.findOne({ ownerId }).exec();

    if (!restaurant) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.NOT_FOUND));
    }

    return restaurant;
  }

  private async assertCategoryExists(categoryId: string): Promise<void> {
    const exists = await this.categoryService.existsById(categoryId);

    if (!exists) {
      throw new NotFoundException(this.t(RESTAURANT_KEYS.CATEGORY_NOT_FOUND));
    }
  }

  private validateOperatingHours(hours: OperatingHourDto[]): void {
    const seen = new Set<string>();

    for (const entry of hours) {
      if (seen.has(entry.day)) {
        throw new BadRequestException(
          this.t(RESTAURANT_KEYS.DUPLICATE_OPERATING_DAYS),
        );
      }

      seen.add(entry.day);

      if (
        this.toMinutes(entry.closingTime) <= this.toMinutes(entry.openingTime)
      ) {
        throw new BadRequestException(
          this.t(RESTAURANT_KEYS.OPERATING_TIME_RANGE_INVALID),
        );
      }
    }
  }

  private toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(RESTAURANT_KEYS.INVALID_ID));
    }
  }

  private toPublicSummary(
    restaurant: RestaurantDocument,
  ): PublicRestaurantSummary {
    return {
      id: restaurant._id.toString(),
      restaurantLogoUrl: restaurant.restaurantLogoUrl,
      storeName: restaurant.storeName,
      storeDescription: restaurant.storeDescription,
      categoryId: restaurant.categoryId.toString(),
      phoneNumber: restaurant.phoneNumber,
      countryCode: restaurant.countryCode,
      email: restaurant.email,
      locationUrl: restaurant.locationUrl,
      address: restaurant.address,
      latitude: this.latOf(restaurant),
      longitude: this.lngOf(restaurant),
      coverImages: restaurant.coverImages ?? [],
      priceTier: restaurant.priceTier,
      operatingHours: restaurant.operatingHours.map((h) => ({
        day: h.day,
        openingTime: h.openingTime,
        closingTime: h.closingTime,
      })),
      status: restaurant.status,
      createdAt: restaurant.createdAt,
      updatedAt: restaurant.updatedAt,
    };
  }

  private toPublic(restaurant: RestaurantDocument): PublicRestaurant {
    return {
      id: restaurant._id.toString(),
      ownerId: restaurant.ownerId.toString(),
      restaurantLogoUrl: restaurant.restaurantLogoUrl,
      storeName: restaurant.storeName,
      storeDescription: restaurant.storeDescription,
      categoryId: restaurant.categoryId.toString(),
      phoneNumber: restaurant.phoneNumber,
      countryCode: restaurant.countryCode,
      email: restaurant.email,
      locationUrl: restaurant.locationUrl,
      address: restaurant.address,
      latitude: this.latOf(restaurant),
      longitude: this.lngOf(restaurant),
      coverImages: restaurant.coverImages ?? [],
      priceTier: restaurant.priceTier,
      operatingHours: restaurant.operatingHours.map((h) => ({
        day: h.day,
        openingTime: h.openingTime,
        closingTime: h.closingTime,
      })),
      civilId: restaurant.civilId,
      civilIdDocument: restaurant.civilIdDocument,
      commercialLicense: restaurant.commercialLicense,
      commercialLicenseDocument: restaurant.commercialLicenseDocument,
      businessRegistrationNumber: restaurant.businessRegistrationNumber,
      businessRegistrationNumberDocument:
        restaurant.businessRegistrationNumberDocument,
      isApproved: restaurant.isApproved,
      approvalStatus: restaurant.approvalStatus,
      rejectionReason: restaurant.rejectionReason,
      status: restaurant.status,
      createdAt: restaurant.createdAt,
      updatedAt: restaurant.updatedAt,
    };
  }

  async findLivePublicIds(opts: {
    categoryId?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
  }): Promise<Types.ObjectId[]> {
    const filter: QueryFilter<RestaurantDocument> = {
      isApproved: true,
      status: RestaurantStatus.ACTIVE,
    };

    if (opts.categoryId && Types.ObjectId.isValid(opts.categoryId)) {
      filter.categoryId = new Types.ObjectId(opts.categoryId);
    }

    if (opts.lat != null && opts.lng != null && opts.radiusKm != null) {
      filter.location = {
        $geoWithin: {
          $centerSphere: [[opts.lng, opts.lat], opts.radiusKm / 6378.1],
        },
      };
    }

    const docs = await this.restaurantModel.find(filter).select('_id').exec();
    return docs.map((doc) => doc._id);
  }

  async offerRefByIds(
    ids: string[],
  ): Promise<Record<string, OfferRestaurantRef>> {
    if (!ids.length) return {};

    const objectIds = [...new Set(ids)]
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const docs = await this.restaurantModel
      .find({ _id: { $in: objectIds } })
      .select('storeName restaurantLogoUrl priceTier location')
      .exec();

    const map: Record<string, OfferRestaurantRef> = {};
    for (const doc of docs) {
      map[doc._id.toString()] = this.toOfferRef(doc);
    }

    return map;
  }

  toOfferRef(restaurant: RestaurantDocument): OfferRestaurantRef {
    return {
      id: restaurant._id.toString(),
      storeName: restaurant.storeName,
      restaurantLogoUrl: restaurant.restaurantLogoUrl,
      priceTier: restaurant.priceTier,
      latitude: this.latOf(restaurant),
      longitude: this.lngOf(restaurant),
    };
  }

  private toGeoPoint(latitude: number, longitude: number): GeoPoint {
    return { type: 'Point', coordinates: [longitude, latitude] };
  }

  private latOf(restaurant: RestaurantDocument): number | null {
    return restaurant.location?.coordinates?.[1] ?? null;
  }

  private lngOf(restaurant: RestaurantDocument): number | null {
    return restaurant.location?.coordinates?.[0] ?? null;
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
