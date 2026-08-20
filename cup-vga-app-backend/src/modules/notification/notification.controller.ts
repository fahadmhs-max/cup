import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators';
import { UserDocument } from '../user/models/user.schema';
import { NotificationService } from './notification.service';
import { ListNotificationsDto, RegisterDeviceTokenDto } from './dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller({ path: 'notifications', version: '1' })
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @ApiOperation({
    summary: "List the current user's notifications (paginated).",
  })
  findAll(
    @CurrentUser() user: UserDocument,
    @Query() query: ListNotificationsDto,
  ) {
    return this.notificationService.findAllForUser(user._id, query);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all of the current user notifications read.' })
  markAllRead(@CurrentUser() user: UserDocument) {
    return this.notificationService.markAllRead(user._id);
  }

  @Post('device-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Register/update a push device token for the current user.',
  })
  registerDeviceToken(
    @CurrentUser() user: UserDocument,
    @Body() dto: RegisterDeviceTokenDto,
  ) {
    return this.notificationService.registerDeviceToken(user._id, dto);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a single notification read.' })
  markRead(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.notificationService.markRead(user._id, id);
  }
}
