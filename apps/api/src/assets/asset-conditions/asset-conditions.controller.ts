//======================================================================
// D:\aruna\apps\api\src\assets\asset_conditions\asset-conditions.controller.ts
//======================================================================

import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Query,
} from "@nestjs/common";

import { AssetConditionsService } from "./asset-conditions.service";
import { CreateAssetConditionDto } from "./dto/create-asset-condition.dto";

@Controller("assets/asset-conditions")
export class AssetConditionsController {

  constructor(private service: AssetConditionsService) {}

  @Post()
  create(@Body() dto: CreateAssetConditionDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query("company_id") companyId?: string) {
    return this.service.findAll(companyId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }

}