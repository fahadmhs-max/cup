import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import {
  NotificationDocument,
  NotificationSchema,
} from './models/notification.schema';
import {
  DeviceTokenDocument,
  DeviceTokenSchema,
} from './models/device-token.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: NotificationDocument.name, schema: NotificationSchema },
      { name: DeviceTokenDocument.name, schema: DeviceTokenSchema },
    ]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
