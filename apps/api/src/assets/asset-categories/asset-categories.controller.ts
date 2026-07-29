//======================================================================
// D:\aruna\apps\api\src\assets\asset-categories\asset-categories.controller.ts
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

import { AssetCategoriesService } from "./asset-categories.service";
import { CreateAssetCategoryDto } from "./dto/create-asset-category.dto";

@Controller("assets/asset-categories")
export class AssetCategoriesController {

  constructor(private service: AssetCategoriesService) {}

  @Post()
  create(@Body() dto: CreateAssetCategoryDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query("company_id") companyId: string) {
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