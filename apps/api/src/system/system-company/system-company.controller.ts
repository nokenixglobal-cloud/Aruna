// ============================================================
// apps/api/src/system/company/system-company.controller.ts
// ============================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";

import { SystemCompanyService } from "./system-company.service";
import { UpdateSystemCompanyDto } from "./dto/update-system-company.dto";

// Sesuaikan import guard dengan struktur project Anda.
// Jika guard admin Anda sudah tersedia, gunakan di sini.
// import { AdminAuthGuard } from "../../auth/guards/admin-auth.guard";

@Controller("system/company")
export class SystemCompanyController {
  constructor(
    private readonly systemCompanyService: SystemCompanyService,
  ) {}

  // ==========================================================
  // GET CURRENT SYSTEM COMPANY
  // GET /api/system/company
  // ==========================================================
  @Get()
  async get() {
    return this.systemCompanyService.get();
  }

  // ==========================================================
  // GET BY ID
  // GET /api/system/company/:id
  // ==========================================================
  @Get(":id")
  async getById(@Param("id") id: string) {
    return this.systemCompanyService.getById(id);
  }

  // ==========================================================
  // CREATE / UPDATE
  // PUT /api/system/company
  // ==========================================================
  @Put()
  async save(
    @Body() data: UpdateSystemCompanyDto,
  ) {
    return this.systemCompanyService.save(data);
  }

  // ==========================================================
  // DELETE
  // DELETE /api/system/company/:id
  // ==========================================================
  @Delete(":id")
  async remove(@Param("id") id: string) {
    return this.systemCompanyService.remove(id);
  }
}