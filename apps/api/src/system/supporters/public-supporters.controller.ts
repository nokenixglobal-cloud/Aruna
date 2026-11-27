//===============================================================
// apps\api\src\system\supporters\public-supporters.controller.ts
//===============================================================

import {
  Controller,
  Get,
  Query,
} from "@nestjs/common";

import { SystemSupportersService } from "./system-supporters.service";

@Controller("public/system/supporters")
export class PublicSupportersController {
  constructor(
    private readonly supportersService: SystemSupportersService,
  ) {}

  @Get()
  findPublic(
    @Query("provinsi_id") provinsiId?: string,
  ) {
    return this.supportersService.findPublic(provinsiId);
  }
}
