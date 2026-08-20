import { Body, Controller, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminAuthService } from './admin-auth.service';
import {
  ChangeAdminPasswordDto,
  UpdateAdminLanguageDto,
  UpdateAdminProfileDto,
} from './dto';
import { AdminDocument } from './models/admin.schema';
import { AdminAuth, CurrentAdmin } from '../common';

@ApiTags('Admin Settings')
@AdminAuth()
@Controller({ path: 'admin/settings', version: '1' })
export class AdminSettingsController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Patch('profile')
  @ApiOperation({ summary: 'Update admin profile (name, picture).' })
  updateProfile(
    @CurrentAdmin() admin: AdminDocument,
    @Body() dto: UpdateAdminProfileDto,
  ) {
    return this.adminAuthService.updateProfile(admin, dto);
  }

  @Patch('password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change admin password.' })
  changePassword(
    @CurrentAdmin() admin: AdminDocument,
    @Body() dto: ChangeAdminPasswordDto,
  ) {
    return this.adminAuthService.changePassword(admin, dto);
  }

  @Patch('language')
  @ApiOperation({ summary: 'Save admin preferred language (en/ar).' })
  updateLanguage(
    @CurrentAdmin() admin: AdminDocument,
    @Body() dto: UpdateAdminLanguageDto,
  ) {
    return this.adminAuthService.updateLanguage(admin, dto);
  }
}
