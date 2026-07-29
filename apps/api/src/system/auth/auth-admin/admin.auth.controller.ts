//=======================================================================
// D:\aruna\apps\api\src\system\auth\auth-admin\admin-auth.controller.ts
//=======================================================================

import {
  Controller,
  Post,
  Body,
  Res,
  Get,
  Req,
  UseGuards,
} from "@nestjs/common";

import type { Response } from "express";
import { AdminAuthService } from "./admin.auth.service";
import { AuthGuard } from "@nestjs/passport";

@Controller("auth/admin")
export class AdminAuthController {
  constructor(private readonly service: AdminAuthService) {}

  // -------------------------------------------------------------------
  // LOGIN
  // -------------------------------------------------------------------
  @Post("login")
  async login(
    @Body() body: any,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.service.login(body);

    res.cookie("admin_token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { message: "Login admin berhasil", user: result.user };
  }

  // -------------------------------------------------------------------
  // LOGOUT
  // -------------------------------------------------------------------
  @Post("logout")
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie("admin_token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    return { message: "Logout admin berhasil" };
  }

  // -------------------------------------------------------------------
  // ME — digunakan oleh adminGuard.tsx di frontend
  // -------------------------------------------------------------------
  @UseGuards(AuthGuard("jwt-admin"))
  @Get("me")
  async me(@Req() req: any) {
    return { user: req.user };
  }
}
