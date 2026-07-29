//========================================================================
// D:\aruna\apps\api\src\settings\system\controllers\periode.controller.ts
//========================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Req,
  BadRequestException,
  UseGuards,                 // ⬅️ TAMBAH
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport"; // ⬅️ TAMBAH
import { PeriodeService } from "../services/periode.service";

@Controller("pengaturan/periode")
@UseGuards(AuthGuard("jwt-user")) // ⬅️ INI KUNCI UTAMA
export class PeriodeController {
  constructor(private readonly service: PeriodeService) {}

  // ================= LIST =================
  @Get()
  async list(@Req() req) {
    const companyId = req.user?.company_id;
    if (!companyId) {
      throw new BadRequestException("Company ID tidak ditemukan di token");
    }

    return this.service.findAll(companyId);
  }

  // ================= GENERATE YEAR =================
  @Post("generate")
  async generate(@Req() req) {
    const companyId = req.user?.company_id;

    if (!companyId) {
      throw new BadRequestException("Company ID tidak ditemukan di token");
    }

    return this.service.generateYear(companyId);
  }

  // ================= CLOSE =================
  @Patch(":id/close")
  async close(
    @Req() req,
    @Param("id") id: string,
  ) {
    const companyId = req.user.company_id;

    if (!companyId) {
      throw new BadRequestException("Company ID tidak ditemukan di token");
    }

    return this.service.close(id, companyId);
  }
}
