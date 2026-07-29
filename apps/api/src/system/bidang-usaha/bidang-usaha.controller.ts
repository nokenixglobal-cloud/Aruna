//=====================================================================
// D:\aruna\apps\api\src\system\bidang-usaha\bidang-usaha.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";
import { BidangUsahaService } from "./bidang-usaha.service";
import { AdminGuard } from "../admin/admin.guard";

@Controller("system/settings/business-fields")
@UseGuards(AdminGuard)
export class BidangUsahaController {
  constructor(private readonly service: BidangUsahaService) {}

  @Get()
  async findAll() {
    return await this.service.findAll();
  }

  @Post()
  async create(@Body() body: any) {
    return await this.service.create(body);
  }

  @Delete(":sector_uuid")
  async delete(@Param("sector_uuid") sector_uuid: string) {
    return await this.service.delete(sector_uuid);
  }
}
