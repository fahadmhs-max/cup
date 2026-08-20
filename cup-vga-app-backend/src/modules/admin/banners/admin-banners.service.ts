import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, UpdateQuery } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { BannerDocument } from './models/banner.schema';
import { CreateBannerDto, UpdateBannerDto } from './dto';
import { CustomerBanner, PublicBanner } from './interfaces';
import { BANNER_KEYS, MAX_ACTIVE_BANNERS } from './constants';

@Injectable()
export class AdminBannersService {
  constructor(
    @InjectModel(BannerDocument.name)
    private readonly bannerModel: Model<BannerDocument>,
  ) {}

  async create(dto: CreateBannerDto): Promise<PublicBanner> {
    const isActive = dto.isActive ?? true;

    if (isActive) {
      await this.assertActiveCapacity();
    }

    const created = await this.bannerModel.create({
      title: dto.title,
      description: dto.description,
      imageUrl: dto.imageUrl,
      targetUrl: dto.targetUrl,
      order: dto.order ?? 0,
      isActive,
    });

    return this.toPublic(created);
  }

  async findAll(): Promise<PublicBanner[]> {
    const banners = await this.bannerModel
      .find()
      .sort({ order: 1, createdAt: -1 })
      .exec();
    return banners.map((banner) => this.toPublic(banner));
  }

  async findActivePublic(): Promise<CustomerBanner[]> {
    const banners = await this.bannerModel
      .find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .exec();

    return banners.map((banner) => ({
      id: banner._id.toString(),
      imageUrl: banner.imageUrl,
      linkUrl: banner.targetUrl ?? '',
      order: banner.order,
      isActive: banner.isActive,
    }));
  }

  async findOne(id: string): Promise<PublicBanner> {
    const banner = await this.findByIdOrFail(id);
    return this.toPublic(banner);
  }

  async update(id: string, dto: UpdateBannerDto): Promise<PublicBanner> {
    const banner = await this.findByIdOrFail(id);

    const activating = dto.isActive === true && !banner.isActive;

    if (activating) {
      await this.assertActiveCapacity();
    }

    const update: UpdateQuery<BannerDocument> = {};

    if (dto.title !== undefined) update.title = dto.title;
    if (dto.description !== undefined) update.description = dto.description;
    if (dto.imageUrl !== undefined) update.imageUrl = dto.imageUrl;
    if (dto.targetUrl !== undefined) update.targetUrl = dto.targetUrl;
    if (dto.order !== undefined) update.order = dto.order;
    if (dto.isActive !== undefined) update.isActive = dto.isActive;

    const updated = await this.bannerModel
      .findByIdAndUpdate(banner._id, update, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(BANNER_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated);
  }

  async remove(id: string): Promise<{ id: string }> {
    this.assertObjectId(id);

    const deleted = await this.bannerModel.findByIdAndDelete(id).exec();

    if (!deleted) {
      throw new NotFoundException(this.t(BANNER_KEYS.NOT_FOUND));
    }

    return { id: deleted._id.toString() };
  }

  countActive(): Promise<number> {
    return this.bannerModel.countDocuments({ isActive: true }).exec();
  }

  private async assertActiveCapacity(): Promise<void> {
    const activeCount = await this.countActive();

    if (activeCount >= MAX_ACTIVE_BANNERS) {
      throw new ConflictException(this.t(BANNER_KEYS.LIMIT_REACHED));
    }
  }

  private async findByIdOrFail(id: string): Promise<BannerDocument> {
    this.assertObjectId(id);

    const banner = await this.bannerModel.findById(id).exec();

    if (!banner) {
      throw new NotFoundException(this.t(BANNER_KEYS.NOT_FOUND));
    }

    return banner;
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(BANNER_KEYS.INVALID_ID));
    }
  }

  private toPublic(banner: BannerDocument): PublicBanner {
    return {
      id: banner._id.toString(),
      title: banner.title,
      description: banner.description,
      imageUrl: banner.imageUrl,
      targetUrl: banner.targetUrl,
      order: banner.order,
      isActive: banner.isActive,
      createdAt: banner.createdAt,
      updatedAt: banner.updatedAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
