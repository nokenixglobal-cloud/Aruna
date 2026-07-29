//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-condition-history\asset-condition-history.controller.ts
//=========================================================================================

import { Controller, Post, Body, Get, Param } from "@nestjs/common";
import { AssetConditionHistoryService } from "./asset-condition-history.service";

@Controller("assets/condition-history")
export class AssetConditionHistoryController {

  constructor(private service: AssetConditionHistoryService) {}

  @Post()
  create(@Body() dto: any) {
    return this.service.create(dto, dto.company_id);
  }

  @Get(":assetId")
  find(@Param("assetId") assetId: string) {
    return this.service.findByAsset(assetId);
  }
}