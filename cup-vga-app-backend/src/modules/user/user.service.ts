import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Model, Types, QueryFilter, UpdateQuery } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { I18nContext } from 'nestjs-i18n';
import { UserDocument } from './models/user.schema';
import { UpdateProfileDto, UpdateSettingsDto } from './dto';
import { PublicUser, UserSettings } from './interfaces';
import { USER_KEYS } from './constants';
import { PAGINATION_CONSTRUCTOR } from '../../shared/helpers/pagination.helper';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(UserDocument.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  create(data: Partial<UserDocument>): Promise<UserDocument> {
    return this.userModel.create(data);
  }

  findOne(filter: QueryFilter<UserDocument>): Promise<UserDocument | null> {
    return this.userModel.findOne(filter).exec();
  }

  findOneWithSecrets(
    filter: QueryFilter<UserDocument>,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOne(filter)
      .select('+password +refreshTokenHash')
      .exec();
  }

  findById(id: string | Types.ObjectId): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  findByEmail(email: string): Promise<UserDocument | null> {
    return this.findOne({ email: email.toLowerCase() });
  }

  findByPhone(phoneNo: string): Promise<UserDocument | null> {
    return this.findOne({ phoneNo });
  }

  async findByIdOrFail(id: string | Types.ObjectId): Promise<UserDocument> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException(this.tUser(USER_KEYS.NOT_FOUND));
    }

    return user;
  }

  updateById(
    id: string | Types.ObjectId,
    update: UpdateQuery<UserDocument>,
  ): Promise<UserDocument | null> {
    return this.userModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  updateOne(
    filter: QueryFilter<UserDocument>,
    update: UpdateQuery<UserDocument>,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOneAndUpdate(filter, update, { new: true })
      .exec();
  }

  deleteById(id: string | Types.ObjectId): Promise<UserDocument | null> {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  async paginate(
    filter: QueryFilter<UserDocument>,
    page: number,
    limit: number,
  ): Promise<{ items: UserDocument[]; count: number }> {
    const query = this.userModel.find(filter).sort({ createdAt: -1 });
    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    return { items, count };
  }

  count(filter: QueryFilter<UserDocument> = {}): Promise<number> {
    return this.userModel.countDocuments(filter).exec();
  }

  findRecent(limit: number): Promise<UserDocument[]> {
    return this.userModel.find().sort({ createdAt: -1 }).limit(limit).exec();
  }

  countCreatedBetween(start: Date, end: Date): Promise<number> {
    return this.userModel
      .countDocuments({ createdAt: { $gte: start, $lt: end } })
      .exec();
  }

  async getSettings(id: string | Types.ObjectId): Promise<UserSettings> {
    const user = await this.findByIdOrFail(id);
    return this.toSettings(user);
  }

  async updateSettings(
    id: string | Types.ObjectId,
    dto: UpdateSettingsDto,
  ): Promise<UserSettings> {
    const updated = await this.updateById(id, dto);

    if (!updated) {
      throw new NotFoundException(this.tUser(USER_KEYS.NOT_FOUND));
    }

    return this.toSettings(updated);
  }

  async updateProfile(
    id: string | Types.ObjectId,
    dto: UpdateProfileDto,
  ): Promise<PublicUser> {
    const update: UpdateQuery<UserDocument> = {};

    if (dto.fullName !== undefined) update.fullName = dto.fullName;
    if (dto.profilePicture !== undefined)
      update.profilePicture = dto.profilePicture;

    const hasPhone = dto.phoneNo !== undefined;
    const hasCountryCode = dto.countryCode !== undefined;

    if (hasPhone !== hasCountryCode) {
      throw new BadRequestException(
        this.tValidation('validation.PHONE_COUNTRY_CODE_PAIR'),
      );
    }

    if (hasPhone && hasCountryCode) {
      update.phoneNo = dto.phoneNo;
      update.countryCode = dto.countryCode;
    }

    if (Object.keys(update).length === 0) {
      throw new BadRequestException(
        this.tValidation('validation.PROFILE_AT_LEAST_ONE'),
      );
    }

    const updated = await this.updateById(id, update);

    if (!updated) {
      throw new NotFoundException(this.tUser(USER_KEYS.NOT_FOUND));
    }

    return this.toPublic(updated);
  }

  toPublic(user: UserDocument): PublicUser {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phoneNo: user.phoneNo,
      countryCode: user.countryCode,
      profilePicture: user.profilePicture,
      isVerified: user.isVerified,
    };
  }

  private toSettings(user: UserDocument): UserSettings {
    return {
      notificationsEnabled: user.notificationsEnabled,
    };
  }

  private tUser(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }

  private tValidation(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
