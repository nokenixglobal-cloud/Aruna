//===========================================================================
// D:\aruna\apps\api\src\assets\asset-disposals\asset-disposals.controller.ts
//===========================================================================

import {
  Controller, Get, Post, Body, Param, Patch
} from "@nestjs/common";
import { AssetDisposalsService } from "./asset-disposals.service";

@Controller("assets/disposals")
export class AssetDisposalsController {

  constructor(private service: AssetDisposalsService) {}

  @Post()
  create(@Body() dto: any) {
    return this.service.create(dto, dto.company_id);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Patch(":id/approve")
  approve(@Param("id") id: string, @Body() body: any) {
    return this.service.approve(id, body.user_id);
  }

  @Patch(":id/execute")
  execute(@Param("id") id: string) {
    return this.service.execute(id);
  }
}