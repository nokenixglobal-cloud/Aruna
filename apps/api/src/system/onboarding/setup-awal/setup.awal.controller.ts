// ================================================================
// apps\api\src\system\setup-awal\setup.awal.controller.ts
// ================================================================

import {
  Controller,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  Body,
  BadRequestException,
  Get,
  Put,
} from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { SetupAwalService } from "./setup.awal.service";
import { AuthGuard } from "@nestjs/passport";
import { UserGuard } from "../../../core/users/user.guard";
import { AdminGuard } from "../../guards/admin.guard";

@Controller("system/setup-awal")
export class SetupAwalController {
  constructor(private readonly service: SetupAwalService) {}

  // ======================================================
  // START SETUP
  // ======================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("start")
  async startSetup(@Req() req: any) {
    await this.service.startSetup(req.user.id);
    return { success: true };
  }

  // ======================================================
  // GET PRICING
  // ======================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("pricing")
  async getPricingUser() {
    return this.service.getPricingForSetupUser();
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("taxes")
  async getTaxesForSetupUser() {
    return { data: await this.service.getTaxesForSetupUser() };
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("review-status")
  async getReviewStatus(@Req() req: any) {
    return this.service.getReviewStatus(req.user.id);
  }

  @UseGuards(AuthGuard("jwt-admin"), AdminGuard)
  @Get("settings/payment-expiry")
  async getPaymentExpirySettings() {
    return this.service.getPaymentExpirySettings();
  }

  @UseGuards(AuthGuard("jwt-admin"), AdminGuard)
  @Put("settings/payment-expiry")
  async updatePaymentExpirySettings(@Body() body: { setting_key?: string; duration?: number; duration_days?: number }, @Req() req: any) {
    const duration = body?.duration ?? body?.duration_days;
    return this.service.updateLifecycleSetting(String(body?.setting_key ?? ""), Number(duration), req.user.id);
  }

  // ======================================================
  // SUBMIT SETUP
  // ======================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("submit")
  @UseInterceptors(
    FileFieldsInterceptor(
      [{ name: "company_logo", maxCount: 1 }],
      {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (_, file, cb) => {
          if (!file.mimetype.startsWith("image/")) {
            return cb(new BadRequestException("File harus gambar"), false);
          }
          cb(null, true);
        },
      }
    )
  )
  async submitSetup(
    @UploadedFiles() files: any,
    @Body() body: any,
    @Req() req: any
  ) {
    files = files || {};

    // ================= SAFE JSON PARSE =================
    body.company = this.safeJson(body.company, "company");
    body.unit_usaha = this.safeJson(body.unit_usaha, "unit_usaha");
    body.pricing = this.safeJson(body.pricing, "pricing");

    if (!body.company?.nama_perusahaan)
      throw new BadRequestException("Nama perusahaan wajib");

    if (!body.unit_usaha || typeof body.unit_usaha !== "object")
      throw new BadRequestException("Unit usaha wajib diisi");

    return this.service.submitSetup(req.user.id, body, files);
  }
  
  // ======================================================
  // GET VA INFO
  // ======================================================

  @Post("submit-organizer")
  submitOrganizer(
    @Req() req,
    @Body() body
  ) {
    return this.service.submitOrganizerSetup(req.user.id, body);
  }

  // ======================================================
  // GET VA INFO
  // ======================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("va")
  async getVA(@Req() req: any) {
    return this.service.getVAInfo(req.user.id);
  }

  // ======================================================
  // JSON HELPER
  // ======================================================
  private safeJson(data: any, name: string) {
    if (!data) return null;
    if (typeof data === "object") return data;
    try {
      return JSON.parse(data);
    } catch {
      throw new BadRequestException(`Format ${name} tidak valid`);
    }
  }
}
