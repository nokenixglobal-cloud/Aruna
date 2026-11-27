//==========================================================
//apps\api\src\system\sponsors\public-sponsors.controller.ts
//==========================================================

import {
  Controller,
  Get,
  Query,
} from "@nestjs/common";

import { SystemSponsorsService } from "./system-sponsors.service";

@Controller("public/system/sponsors")
export class PublicSponsorsController {
  constructor(
    private readonly sponsorsService: SystemSponsorsService,
  ) {}

  @Get()
  findPublic(
    @Query("provinsi_id") provinsiId?: string,
  ) {
    return this.sponsorsService.findPublic(provinsiId);
  }
}
