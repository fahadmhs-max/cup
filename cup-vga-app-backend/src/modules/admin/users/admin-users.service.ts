import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFilter, Types } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { UserService } from '../../user/user.service';
import { UserDocument } from '../../user/models/user.schema';
import { ListAdminUsersDto, ToggleUserStatusDto } from './dto';
import { UserStatusFilter, UserVerifiedFilter } from './enums';
import { AdminUser } from './interfaces';
import { ADMIN_AUTH_KEYS } from '../auth/constants';
import { METADATA_CONSTRUCTOR } from '../../../shared/helpers/pagination.helper';
import { escapeRegex } from '../../../shared/helpers/regex.helper';
import { IPaginationMeta } from '../../../shared/types';

@Injectable()
export class AdminUsersService {
  constructor(private readonly userService: UserService) {}

  async list(
    dto: ListAdminUsersDto,
  ): Promise<{ data: AdminUser[]; meta: IPaginationMeta }> {
    const { page, limit } = dto;
    const filter = this.buildFilter(dto);

    const { items, count } = await this.userService.paginate(
      filter,
      page,
      limit,
    );

    return {
      data: items.map((user) => this.toAdminUser(user)),
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  async setStatus(id: string, dto: ToggleUserStatusDto): Promise<AdminUser> {
    this.assertObjectId(id);

    const user = await this.userService.findById(id);

    if (!user) {
      throw new NotFoundException(this.t(ADMIN_AUTH_KEYS.USER_NOT_FOUND));
    }

    const nextActive = dto.isActive ?? !user.isActive;
    const updated = await this.userService.updateById(id, {
      isActive: nextActive,
    });

    if (!updated) {
      throw new NotFoundException(this.t(ADMIN_AUTH_KEYS.USER_NOT_FOUND));
    }

    return this.toAdminUser(updated);
  }

  async listRecent(limit: number): Promise<AdminUser[]> {
    const users = await this.userService.findRecent(limit);
    return users.map((user) => this.toAdminUser(user));
  }

  private buildFilter(dto: ListAdminUsersDto): QueryFilter<UserDocument> {
    const filter: QueryFilter<UserDocument> = {};

    if (dto.status === UserStatusFilter.ACTIVE) filter.isActive = true;
    else if (dto.status === UserStatusFilter.INACTIVE) filter.isActive = false;

    if (dto.verified === UserVerifiedFilter.YES) filter.isVerified = true;
    else if (dto.verified === UserVerifiedFilter.NO) filter.isVerified = false;

    if (dto.search) {
      const regex = new RegExp(escapeRegex(dto.search), 'i');
      filter.$or = [{ fullName: regex }, { email: regex }, { phoneNo: regex }];
    }

    return filter;
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(ADMIN_AUTH_KEYS.USER_INVALID_ID));
    }
  }

  private toAdminUser(user: UserDocument): AdminUser {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phoneNo: user.phoneNo,
      countryCode: user.countryCode,
      profilePicture: user.profilePicture,
      isVerified: user.isVerified,
      isActive: user.isActive,
      notificationsEnabled: user.notificationsEnabled,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
