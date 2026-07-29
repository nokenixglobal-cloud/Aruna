//==================================================================
// D:\aruna\apps\api\src\app-users\bootstrap\bootstrap.controller.ts
//==================================================================

import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppUserService } from './bootstrap.service';
import { UserGuard } from '../../system/users/user.guard';

@Controller('app')
export class AppUserController {
  constructor(
    private readonly appUserService: AppUserService
  ) {}

  // =====================================================
  // /app/start
  // - KHUSUS routing & flow user
  // =====================================================
  @UseGuards(AuthGuard('jwt-user'), UserGuard)
  @Get('start')
  async start(@Req() req: any) {
    const userId = req.user.id;

    const { user, units } = await this.appUserService.getMe(userId);

    if (user.status_setup !== 'completed') {
      return { action: 'redirect', path: '/setup-awal' };
    }

    if (!user.has_paid) {
      return { action: 'redirect', path: '/setup-awal/payment' };
    }

    if (!user.is_approved) {
      return { action: 'redirect', path: '/setup-awal/waiting-approval' };
    }

    if (!units || units.length === 0) {
      return { action: 'redirect', path: '/setup-awal' };
    }

    if (units.length === 1) {
      return {
        action: 'redirect',
        path: `/dashboard/${units[0].id}`,
      };
    }

    return {
      action: 'redirect',
      path: '/dashboard',
    };
  }

  // =====================================================
  // /app/me
  // - SATU-SATUNYA sumber data UI
  // - Sidebar, Header, Profile
  // =====================================================
  @UseGuards(AuthGuard('jwt-user'), UserGuard)
  @Get('me')
  async me(@Req() req: any) {
    const userId = req.user.id;
    return this.appUserService.getMe(userId, req.user); // ⬅ kirim auth user
  }
}
