import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators';
import { UserDocument } from './models/user.schema';
import { UserService } from './user.service';
import { UpdateProfileDto, UpdateSettingsDto } from './dto';

@ApiTags('Users')
@Controller({ path: 'users', version: '1' })
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return the current authenticated user.' })
  me(@CurrentUser() user: UserDocument) {
    return this.userService.toPublic(user);
  }

  @Patch('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update the current user profile (fullName, phone, picture).',
  })
  updateProfile(
    @CurrentUser() user: UserDocument,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.userService.updateProfile(user._id, dto);
  }

  @Get('me/settings')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the current user notification settings.' })
  getSettings(@CurrentUser() user: UserDocument) {
    return this.userService.getSettings(user._id);
  }

  @Patch('me/settings')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update the current user notification settings.' })
  updateSettings(
    @CurrentUser() user: UserDocument,
    @Body() dto: UpdateSettingsDto,
  ) {
    return this.userService.updateSettings(user._id, dto);
  }
}
