//=================================================================================
// apps\api\src\system\unit-usaha-initial\unit.usaha.initial.controller.ts
//=================================================================================

import {
  Controller,
  Get,
  Param,
  Put,
  Body,
  Post,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { UnitUsahaInitialService } from "./unit.usaha.initial.service";
import { UserGuard } from "../../../core/users/user.guard";

@Controller("unit-usaha")
export class UnitUsahaInitialController {
  constructor(private readonly service: UnitUsahaInitialService) {}

  // ====================================================
  // SETUP AWAL — CREATE MULTIPLE UNIT USAHA
  // ====================================================
  @UseGuards(UserGuard)
  @Post("setup-awal")
  async createFromSetup(@Body() body: any, @Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new BadRequestException("User tidak valid");
    }

    const units = body.units || body.unit_usaha;
    const companyId = body.company_id || null;

    if (!Array.isArray(units) || units.length === 0) {
      throw new BadRequestException("Unit usaha wajib diisi");
    }

    return this.service.createFromSetup(units, userId, companyId);
  }

  // ====================================================
  // SELECT UNIT USAHA AKTIF
  // ====================================================
  @UseGuards(UserGuard)
  @Post("select")
  selectUnit(@Body() body: any, @Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new BadRequestException("User tidak valid");
    }

    const unitId = body.unit_id;
    if (!unitId || isNaN(Number(unitId))) {
      throw new BadRequestException("Unit ID tidak valid");
    }

    return this.service.selectUnit(Number(unitId), userId);
  }

  // ====================================================
  // GET UNIT USAHA MILIK USER LOGIN
  // ====================================================
  @UseGuards(UserGuard)
  @Get("by-user/me")
  getMyUnits(@Req() req: any) {
    const userId = req.user?.id;
    if (!userId) {
      throw new BadRequestException("User tidak valid");
    }

    return this.service.getByUser(userId);
  }

  // ====================================================
  // GET UNIT USAHA BY USER ID (UUID SUPPORT)
  // ====================================================
  @Get("by-user/:userId")
  getByUser(@Param("userId") userId: string) {
    if (!userId) {
      throw new BadRequestException("User ID tidak valid");
    }

    return this.service.getByUser(userId);
  }

  // ====================================================
  // GET DETAIL UNIT USAHA
  // ====================================================
  @Get(":id")
  getOne(@Param("id") id: string) {
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException("ID unit tidak valid");
    }

    return this.service.getOne(Number(id));
  }

  // ====================================================
  // UPDATE UNIT USAHA
  // ====================================================
  @Put(":id")
  update(@Param("id") id: string, @Body() data: any) {
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException("ID unit tidak valid");
    }

    return this.service.updateUnit(Number(id), data);
  }
}
