// ====================================================================
// apps\api\src\system\auth\auth-user\user.auth.controller.ts
// ====================================================================

import {
  Controller,
  Post,
  Body,
  Res,
  Get,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import type { Response } from "express";
import { AuthGuard } from "@nestjs/passport";

import { UserAuthService } from "./user.auth.service";
import { ProfileService } from "../../../app-users/profile/profile.service";
import { NotificationsService } from "../../../notifications/notifications.service";

// ====================================================================
// AUTH USER CONTROLLER
// Base: /api/auth/user
// ====================================================================
@Controller("auth/user")
export class UserAuthController {
  constructor(
    private readonly service: UserAuthService,
    private readonly profileService: ProfileService,
    private readonly notifications: NotificationsService,
  ) {}

  // --------------------------------------------------
  // REGISTER
  // --------------------------------------------------
  @Post("register")
  async register(@Body() body: any) {
    try {
      return await this.service.register(body);
    } catch (err: any) {
      throw new BadRequestException(
        err.message || "Registrasi gagal",
      );
    }
  }

  @Post("request-password-reset")
  async requestPasswordReset(@Body() body: any) {
    return this.service.requestPasswordReset(body?.email);
  }

  @Post("set-password")
  async setPassword(@Body() body: any) {
    return this.service.setPassword(body?.token, body?.password);
  }

  // --------------------------------------------------
  // LOGIN
  // --------------------------------------------------
  @Post("login")
  async login(
    @Body() body: any,
    @Req() req: any,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result =
      await this.service.login(body, {
        ipAddress: req.ip ?? req.socket?.remoteAddress ?? null,
        userAgent: req.get?.("user-agent") ?? null,
      });

    if (!result?.token) {
      throw new BadRequestException(
        "Token gagal dibuat.",
      );
    }

    await this.notifications.notifyUser(result.user.id, "system", {
      title: "Login berhasil",
      message: "Akun Anda baru saja digunakan untuk masuk. Jika ini bukan Anda, segera amankan akun.",
      ref_id: result.user.id,
      ref_type: "user_login",
      url: "/profile/preferensi/notifications",
    });

    // ======================================================
    // FINAL COOKIE CONFIG — DEV & PROD
    // ======================================================

    const isProd =
      process.env.NODE_ENV === "production";

    res.clearCookie("admin_token", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd
        ? "none"
        : "lax",
      path: "/",
    });

    res.cookie(
      "jwt-user",
      result.token,
      {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd
          ? "none"
          : "lax",
        path: "/",
        maxAge:
          7 *
          24 *
          60 *
          60 *
          1000,
      },
    );

    return {
      message:
        "Login berhasil",

      user:
        result.user,

      token:
        result.token,
    };
  }

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------
  @Post("logout")
  async logout(
    @Req() req: any,
    @Res({ passthrough: true })
    res: Response,
  ) {
    await this.service.closeSessionFromToken(req?.cookies?.["jwt-user"]);
    const isProd =
      process.env.NODE_ENV ===
      "production";

    res.clearCookie(
      "jwt-user",
      {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd
          ? "none"
          : "lax",
        path: "/",
      },
    );

    return {
      message:
        "Logout berhasil",
    };
  }

  // --------------------------------------------------
  // ME (PROFILE)
  // --------------------------------------------------
  @Get("me")
  @UseGuards(
    AuthGuard("jwt-user"),
  )
  async me(
    @Req() req: any,
  ) {
    const u = req.user;

    if (!u) {
      return {
        user: null,
      };
    }

    const profile =
      await this.profileService.getProfile(
        u.id,
      );

    return {
      user: {
        id:
          u.id,

        email:
          u.email,

        nama:
          profile?.full_name ??
          u.nama,

        no_hp:
          u.no_hp ??
          profile?.phone ??
          null,

        role:
          u.role,

        roles:
          u.roles,

        scope:
          u.scope,

        scopes:
          Array.isArray(u.scopes)
            ? u.scopes
            : [],

        type:
          u.type,

        tenant_id:
          u.tenant_id,

        tenant:
          u.tenant ??
          null,

        company_id:
          u.company_id ??
          null,

        unit_uuid:
          u.unit_uuid ??
          null,

        status_setup:
          u.status_setup,

        is_approved:
          u.is_approved,

        has_paid:
          u.has_paid,

        avatar_url:
          profile?.avatar_url ??
          null,

        provinsi_id:
          profile?.provinsi_id ??
          null,

        company:
          u.company ??
          null,

        units:
          Array.isArray(
            u.units,
          )
            ? u.units
            : [],
      },
    };
  }

  // --------------------------------------------------
  // ALIAS: /api/auth/user/check
  // --------------------------------------------------
  @Get("check")
  @UseGuards(
    AuthGuard("jwt-user"),
  )
  async check(
    @Req() req: any,
  ) {
    const u =
      req.user;

    if (!u) {
      return {
        user: null,
      };
    }

    return {
      user: {
        id:
          u.id,

        email:
          u.email,

        nama:
          u.nama,

        role:
          u.role,

        roles:
          u.roles,

        scope:
          u.scope,
        scopes:
          Array.isArray(u.scopes)
            ? u.scopes
            : [],
        type:
          u.type,

        tenant_id:
          u.tenant_id,

        tenant:
          u.tenant ??
          null,

        company_id:
          u.company_id ??
          null,

        unit_uuid:
          u.unit_uuid ??
          null,

        status_setup:
          u.status_setup,

        is_approved:
          u.is_approved,

        has_paid:
          u.has_paid,

        company:
          u.company ??
          null,

        units:
          Array.isArray(
            u.units,
          )
            ? u.units
            : [],
      },
    };
  }

  // --------------------------------------------------
  // SYSTEM ME
  // SUPER ADMIN DASHBOARD UMUM
  // --------------------------------------------------
  @Get("system-me")
  @UseGuards(
    AuthGuard("jwt-admin"),
  )
  async systemMe(
    @Req() req: any,
  ) {
    const u =
      req.user;

    if (!u) {
      return {
        user: null,
      };
    }

    return {
      user: {
        id:
          u.id,

        email:
          u.email,

        nama:
          u.nama,

        role:
          u.role,

        roles:
          u.roles,

        scope:
          "system",

        type:
          "admin",

        company:
          null,

        units: [],

        tenant_id:
          null,

        company_id:
          null,

        status_setup:
          true,

        is_approved:
          true,

        isSuperAdmin:
          u.isSuperAdmin === true,

        admin_scope_level:
          u.admin_scope_level ?? (u.isSuperAdmin === true ? "GLOBAL" : "UNASSIGNED"),

        admin_province_id:
          u.admin_province_id ?? null,

        admin_kabupaten_id:
          u.admin_kabupaten_id ?? null,

        has_paid:
          true,
      },
    };
  }
}

// ====================================================================
// GLOBAL ALIAS CONTROLLER
// Base: /api/auth/check
// ====================================================================
@Controller("auth")
export class AuthCheckAliasController {
  @Get("check")
  @UseGuards(
    AuthGuard("jwt-user"),
  )
  async check(
    @Req() req: any,
  ) {
    return {
      user:
        req.user ??
        null,
    };
  }
}
