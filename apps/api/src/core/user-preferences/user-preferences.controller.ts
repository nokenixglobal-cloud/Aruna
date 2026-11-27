//============================================================
// apps/api/src/core/user-preferences/user-preferences.controller.ts
//============================================================

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Put,
  Req,
  Delete,
} from "@nestjs/common";

import type { Request } from "express";

import {
  UserPreferencesService,
} from "./user-preferences.service";

import {
  UpdateUserPreferencesDto,
} from "./dto/update-user-preferences.dto";

import {
  UpdateThemePreferencesDto,
} from "./dto/update-theme-preferences.dto";

/* ============================================================
   REQUEST USER TYPE

   Disesuaikan dengan payload authentication
   yang menaruh user.id pada request.user.
============================================================ */

type AuthenticatedRequest =
  Request & {
    user: {
      id: string;
    };
  };

@Controller("core/user-preferences")
export class UserPreferencesController {

  constructor(
    private readonly service:
      UserPreferencesService,
  ) {}

  /* ==========================================================
     GET CURRENT USER PREFERENCES

     GET /core/user-preferences
  ========================================================== */

  @Get()
  @HttpCode(HttpStatus.OK)
  async findMine(
    @Req()
    req: AuthenticatedRequest,
  ) {
    return await this.service.findByUser(
      req.user.id,
    );
  }

  /* ==========================================================
     UPDATE GENERAL PREFERENCES

     PUT /core/user-preferences
  ========================================================== */

  @Put()
  @HttpCode(HttpStatus.OK)
  async update(
    @Req()
    req: AuthenticatedRequest,

    @Body()
    dto: UpdateUserPreferencesDto,
  ) {
    return await this.service.update(
      req.user.id,
      dto,
    );
  }

  /* ==========================================================
     UPDATE THEME

     PUT /core/user-preferences/theme
  ========================================================== */

  @Put("theme")
  @HttpCode(HttpStatus.OK)
  async updateTheme(
    @Req()
    req: AuthenticatedRequest,

    @Body()
    dto: UpdateThemePreferencesDto,
  ) {
    return await this.service.updateTheme(
      req.user.id,
      dto,
    );
  }

  /* ==========================================================
     RESET CUSTOM THEME

     DELETE /core/user-preferences/theme/custom
  ========================================================== */

  @Delete("theme/custom")
  @HttpCode(HttpStatus.OK)
  async resetCustomTheme(
    @Req()
    req: AuthenticatedRequest,
  ) {
    return await this.service.resetCustomTheme(
      req.user.id,
    );
  }
}