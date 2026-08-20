import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../auth/decorators';
import { AdminAuthService } from './admin-auth.service';
import { AdminLoginDto, AdminRefreshTokenDto } from './dto';
import { AdminDocument } from './models/admin.schema';
import type { AdminRefreshPrincipal } from './interfaces';
import { AdminAuth, AdminRefreshTokenGuard, CurrentAdmin } from '../common';

@ApiTags('Admin Auth')
@Controller({ path: 'admin/auth', version: '1' })
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin login (email + password, optional rememberMe).',
  })
  login(@Body() dto: AdminLoginDto) {
    return this.adminAuthService.login(dto);
  }

  @Public()
  @UseGuards(AdminRefreshTokenGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate admin access/refresh tokens.' })
  refresh(
    @Body() _dto: AdminRefreshTokenDto,
    @CurrentAdmin() principal: AdminRefreshPrincipal,
  ) {
    return this.adminAuthService.refresh(principal);
  }

  @AdminAuth()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Invalidate the admin refresh token.' })
  logout(@CurrentAdmin() admin: AdminDocument) {
    return this.adminAuthService.logout(admin);
  }

  @AdminAuth()
  @Get('me')
  @ApiOperation({ summary: 'Get the current admin profile.' })
  me(@CurrentAdmin() admin: AdminDocument) {
    return this.adminAuthService.getProfile(admin);
  }
}
