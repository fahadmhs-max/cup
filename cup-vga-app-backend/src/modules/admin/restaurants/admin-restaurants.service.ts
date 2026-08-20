import { BadRequestException, Injectable } from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';
import { RestaurantService } from '../../restaurant/restaurant.service';
import { RestaurantDocument } from '../../restaurant/models/restaurant.schema';
import {
  RestaurantApprovalStatus,
  RestaurantStatus,
} from '../../restaurant/enums';
import { RestaurantAdminListParams } from '../../restaurant/interfaces';
import { OfferService } from '../../offer/offer.service';
import { OfferSummary } from '../../offer/interfaces';
import { CategoryService } from '../../category/category.service';
import { ListAdminRestaurantsDto, UpdateApprovalDto } from './dto';
import { ApprovalStatusFilter, RestaurantStatusFilter } from './enums';
import { AdminRestaurant } from './interfaces';
import { ADMIN_AUTH_KEYS } from '../auth/constants';
import { METADATA_CONSTRUCTOR } from '../../../shared/helpers/pagination.helper';
import { IPaginationMeta } from '../../../shared/types';
import { S3Service } from '../../../shared/storage';

@Injectable()
export class AdminRestaurantsService {
  constructor(
    private readonly restaurantService: RestaurantService,
    private readonly offerService: OfferService,
    private readonly categoryService: CategoryService,
    private readonly s3: S3Service,
  ) {}

  async list(
    dto: ListAdminRestaurantsDto,
  ): Promise<{ data: AdminRestaurant[]; meta: IPaginationMeta }> {
    const { page, limit } = dto;

    const params: RestaurantAdminListParams = {
      page,
      limit,
      search: dto.search,
      approvalStatus:
        dto.approvalStatus && dto.approvalStatus !== ApprovalStatusFilter.ALL
          ? (dto.approvalStatus as unknown as RestaurantApprovalStatus)
          : undefined,
      status:
        dto.status && dto.status !== RestaurantStatusFilter.ALL
          ? (dto.status as unknown as RestaurantStatus)
          : undefined,
      categoryId:
        dto.categoryId && dto.categoryId !== 'all' ? dto.categoryId : undefined,
    };

    const { items, count } = await this.restaurantService.adminPaginate(params);

    const [titles, offersMap] = await Promise.all([
      this.categoryService.mapTitlesByIds(
        items.map((r) => r.categoryId.toString()),
      ),
      this.offerService.summariesByRestaurantIds(
        items.map((r) => r._id.toString()),
      ),
    ]);

    const data = await Promise.all(
      items.map((restaurant) =>
        this.toAdminRestaurant(
          restaurant,
          titles[restaurant.categoryId.toString()] ?? '',
          offersMap[restaurant._id.toString()] ?? [],
        ),
      ),
    );

    return { data, meta: METADATA_CONSTRUCTOR(page, limit, count) };
  }

  async getById(id: string): Promise<AdminRestaurant> {
    const restaurant = await this.restaurantService.adminFindByIdOrFail(id);
    return this.enrich(restaurant);
  }

  async setApproval(
    id: string,
    dto: UpdateApprovalDto,
  ): Promise<AdminRestaurant> {
    if (
      dto.approvalStatus === RestaurantApprovalStatus.REJECTED &&
      !dto.rejectionReason?.trim()
    ) {
      throw new BadRequestException(
        this.t(ADMIN_AUTH_KEYS.REJECTION_REASON_REQUIRED),
      );
    }

    const restaurant = await this.restaurantService.adminSetApproval(
      id,
      dto.approvalStatus,
      dto.rejectionReason,
    );

    return this.enrich(restaurant);
  }

  async listAwaitingApproval(limit: number): Promise<AdminRestaurant[]> {
    const items = await this.restaurantService.adminListPending(limit);

    const [titles, offersMap] = await Promise.all([
      this.categoryService.mapTitlesByIds(
        items.map((r) => r.categoryId.toString()),
      ),
      this.offerService.summariesByRestaurantIds(
        items.map((r) => r._id.toString()),
      ),
    ]);

    return Promise.all(
      items.map((restaurant) =>
        this.toAdminRestaurant(
          restaurant,
          titles[restaurant.categoryId.toString()] ?? '',
          offersMap[restaurant._id.toString()] ?? [],
        ),
      ),
    );
  }

  private async enrich(
    restaurant: RestaurantDocument,
  ): Promise<AdminRestaurant> {
    const categoryId = restaurant.categoryId.toString();

    const [titles, offers] = await Promise.all([
      this.categoryService.mapTitlesByIds([categoryId]),
      this.offerService.summariesByRestaurant(restaurant._id.toString()),
    ]);

    return this.toAdminRestaurant(restaurant, titles[categoryId] ?? '', offers);
  }

  private async toAdminRestaurant(
    restaurant: RestaurantDocument,
    categoryName: string,
    offers: OfferSummary[],
  ): Promise<AdminRestaurant> {
    // Private documents are stored as S3 keys; resolve them to fresh,
    // short-lived presigned URLs so the admin can open them. Legacy values
    // that are already full URLs pass through unchanged.
    const [
      civilIdDocument,
      commercialLicenseDocument,
      businessRegistrationNumberDocument,
    ] = await Promise.all([
      this.s3.resolveUrl(restaurant.civilIdDocument),
      this.s3.resolveUrl(restaurant.commercialLicenseDocument),
      this.s3.resolveUrl(restaurant.businessRegistrationNumberDocument),
    ]);

    return {
      id: restaurant._id.toString(),
      ownerId: restaurant.ownerId.toString(),
      storeName: restaurant.storeName,
      storeDescription: restaurant.storeDescription,
      restaurantLogoUrl: restaurant.restaurantLogoUrl,
      categoryId: restaurant.categoryId.toString(),
      categoryName,
      phoneNumber: restaurant.phoneNumber,
      countryCode: restaurant.countryCode,
      email: restaurant.email,
      address: restaurant.address,
      locationUrl: restaurant.locationUrl,
      operatingHours: restaurant.operatingHours.map((h) => ({
        day: h.day,
        openingTime: h.openingTime,
        closingTime: h.closingTime,
      })),
      civilId: restaurant.civilId,
      civilIdDocument: civilIdDocument ?? restaurant.civilIdDocument,
      commercialLicense: restaurant.commercialLicense,
      commercialLicenseDocument:
        commercialLicenseDocument ?? restaurant.commercialLicenseDocument,
      businessRegistrationNumber: restaurant.businessRegistrationNumber,
      businessRegistrationNumberDocument,
      approvalStatus: restaurant.approvalStatus,
      status: restaurant.status,
      rejectionReason: restaurant.rejectionReason,
      offers,
      createdAt: restaurant.createdAt,
      updatedAt: restaurant.updatedAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
