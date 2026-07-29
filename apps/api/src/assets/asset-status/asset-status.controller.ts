//======================================================================
// D:\aruna\apps\api\src\assets\asset-status\asset-status.controller.ts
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

import { AssetStatusService } from "./asset-status.service";
import { CreateAssetStatusDto } from "./dto/create-asset-status.dto";

@Controller("assets/asset-status")
export class AssetStatusController {

  constructor(private service: AssetStatusService) {}

  @Post()
  create(@Body() dto: CreateAssetStatusDto) {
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