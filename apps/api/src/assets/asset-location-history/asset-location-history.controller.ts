//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-location-history\asset-location-history.controller.ts
//=========================================================================================

import { Controller, Post, Body, Get, Param } from "@nestjs/common";
import { AssetLocationHistoryService } from "./asset-location-history.service";

@Controller("assets/location-history")
export class AssetLocationHistoryController {

  constructor(private service: AssetLocationHistoryService) {}

  @Post()
  create(@Body() dto: any) {
    return this.service.create(dto, dto.company_id);
  }

  @Get(":assetId")
  find(@Param("assetId") assetId: string) {
    return this.service.findByAsset(assetId);
  }
  
  @Get()
  findAll() {
    return this.service.findAll();
  }  
}