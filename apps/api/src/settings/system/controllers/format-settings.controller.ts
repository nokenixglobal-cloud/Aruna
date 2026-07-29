//=================================================================
// D:\aruna\apps\api\src\settings\system\controllers\format-settings.controller.ts
//=================================================================

import {
  Body,
  Controller,
  Get,
  Post,
  Put,
} from "@nestjs/common";
import { FormatSettingsService } from "../services/format-settings.service";
import { UpdateFormatSettingsDto } from "../dto/format-settings.dto";

@Controller("pengaturan/system/format")
export class FormatSettingsController {
  constructor(
    private readonly service: FormatSettingsService,
  ) {}

  // ================= GET =================
  @Get()
  async get() {
    return this.service.getSettings();
  }

  // ================= UPDATE (FRONTEND LAMA) =================
  @Post("update")
  async updatePost(@Body() dto: UpdateFormatSettingsDto) {
    return this.service.updateSettings(dto);
  }

  // ================= UPDATE (STANDAR REST) =================
  @Put()
  async updatePut(@Body() dto: UpdateFormatSettingsDto) {
    return this.service.updateSettings(dto);
  }
}
