import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types, UpdateQuery } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { CategoryDocument } from './models/category.schema';
import { CreateCategoryDto, ListCategoriesDto, UpdateCategoryDto } from './dto';
import { PublicCategory } from './interfaces';
import { CATEGORY_KEYS } from './constants';
import {
  METADATA_CONSTRUCTOR,
  PAGINATION_CONSTRUCTOR,
} from '../../shared/helpers/pagination.helper';
import { escapeRegex } from '../../shared/helpers/regex.helper';
import { IPaginationMeta } from '../../shared/types';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(CategoryDocument.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<PublicCategory> {
    const created = await this.categoryModel.create({
      title: dto.title,
      logoUrl: dto.logoUrl,
    });

    return this.toPublic(created);
  }

  async findAll(
    dto: ListCategoriesDto,
  ): Promise<{ data: PublicCategory[]; meta: IPaginationMeta }> {
    const { page, limit, search } = dto;

    const filter: QueryFilter<CategoryDocument> = {};
    if (search) {
      filter.title = new RegExp(escapeRegex(search), 'i');
    }

    const query = this.categoryModel.find(filter).sort({ createdAt: -1 });
    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
      this.categoryModel.countDocuments(filter).exec(),
    ]);

    return {
      data: items.map((item) => this.toPublic(item)),
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  async findOneById(id: string): Promise<PublicCategory> {
    const category = await this.findByIdOrFail(id);
    return this.toPublic(category);
  }

  async existsById(id: string | Types.ObjectId): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const found = await this.categoryModel.exists({ _id: id }).exec();
    return found !== null;
  }

  async mapTitlesByIds(ids: string[]): Promise<Record<string, string>> {
    if (!ids.length) return {};

    const objectIds = [...new Set(ids)]
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));

    const categories = await this.categoryModel
      .find({ _id: { $in: objectIds } })
      .select('title')
      .exec();

    const map: Record<string, string> = {};
    for (const category of categories) {
      map[category._id.toString()] = category.title;
    }

    return map;
  }

  count(): Promise<number> {
    return this.categoryModel.countDocuments().exec();
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<PublicCategory> {
    const update: UpdateQuery<CategoryDocument> = {};

    if (dto.title !== undefined) update.title = dto.title;
    if (dto.logoUrl !== undefined) update.logoUrl = dto.logoUrl;

    if (Object.keys(update).length === 0) {
      throw new BadRequestException(this.t('validation.CATEGORY_AT_LEAST_ONE'));
    }

    this.assertObjectId(id);

    const updated = await this.categoryModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(CATEGORY_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated);
  }

  async remove(id: string): Promise<{ id: string }> {
    this.assertObjectId(id);

    const deleted = await this.categoryModel.findByIdAndDelete(id).exec();

    if (!deleted) {
      throw new NotFoundException(this.t(CATEGORY_KEYS.NOT_FOUND));
    }

    return { id: deleted._id.toString() };
  }

  private async findByIdOrFail(id: string): Promise<CategoryDocument> {
    this.assertObjectId(id);

    const category = await this.categoryModel.findById(id).exec();

    if (!category) {
      throw new NotFoundException(this.t(CATEGORY_KEYS.NOT_FOUND));
    }

    return category;
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(CATEGORY_KEYS.INVALID_ID));
    }
  }

  private toPublic(category: CategoryDocument): PublicCategory {
    return {
      id: category._id.toString(),
      title: category.title,
      logoUrl: category.logoUrl,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
