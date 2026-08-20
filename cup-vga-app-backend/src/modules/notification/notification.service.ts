import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { NotificationDocument } from './models/notification.schema';
import { DeviceTokenDocument } from './models/device-token.schema';
import { ListNotificationsDto, RegisterDeviceTokenDto } from './dto';
import { PublicNotification } from './interfaces';
import { NOTIFICATION_KEYS } from './constants';
import { NotificationType } from './enums';
import {
  METADATA_CONSTRUCTOR,
  PAGINATION_CONSTRUCTOR,
} from '../../shared/helpers/pagination.helper';
import { IPaginationMeta } from '../../shared/types';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(NotificationDocument.name)
    private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(DeviceTokenDocument.name)
    private readonly deviceTokenModel: Model<DeviceTokenDocument>,
  ) {}

  async findAllForUser(
    userId: Types.ObjectId,
    dto: ListNotificationsDto,
  ): Promise<{ data: PublicNotification[]; meta: IPaginationMeta }> {
    const { page, limit } = dto;

    const query = this.notificationModel
      .find({ userId })
      .sort({ createdAt: -1 });

    const [items, count] = await Promise.all([
      PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
      this.notificationModel.countDocuments({ userId }).exec(),
    ]);

    return {
      data: items.map((item) => this.toPublic(item)),
      meta: METADATA_CONSTRUCTOR(page, limit, count),
    };
  }

  async markRead(
    userId: Types.ObjectId,
    id: string,
  ): Promise<{ message: string }> {
    this.assertObjectId(id);

    const updated = await this.notificationModel
      .findOneAndUpdate({ _id: id, userId }, { isRead: true }, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(NOTIFICATION_KEYS.NOT_FOUND));
    }

    return { message: this.t(NOTIFICATION_KEYS.MARKED_READ) };
  }

  async markAllRead(userId: Types.ObjectId): Promise<{ message: string }> {
    await this.notificationModel
      .updateMany({ userId, isRead: false }, { isRead: true })
      .exec();

    return { message: this.t(NOTIFICATION_KEYS.ALL_MARKED_READ) };
  }

  async registerDeviceToken(
    userId: Types.ObjectId,
    dto: RegisterDeviceTokenDto,
  ): Promise<{ message: string }> {
    await this.deviceTokenModel
      .findOneAndUpdate(
        { token: dto.token },
        { userId, token: dto.token, platform: dto.platform },
        { upsert: true, new: true },
      )
      .exec();

    return { message: this.t(NOTIFICATION_KEYS.DEVICE_TOKEN_SAVED) };
  }

  async createForUser(
    userId: Types.ObjectId,
    payload: { title: string; body: string; type?: NotificationType | string },
  ): Promise<PublicNotification> {
    const created = await this.notificationModel.create({
      userId,
      title: payload.title,
      body: payload.body,
      type: payload.type ?? NotificationType.SYSTEM,
    });

    return this.toPublic(created);
  }

  private assertObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(this.t(NOTIFICATION_KEYS.INVALID_ID));
    }
  }

  private toPublic(notification: NotificationDocument): PublicNotification {
    return {
      id: notification._id.toString(),
      title: notification.title,
      body: notification.body,
      type: notification.type,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
