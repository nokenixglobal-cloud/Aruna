//===============================================================
// D:\aruna\apps\api\src\assets\asset-pic\asset-pic.controller.ts
//===============================================================

import {
  Controller,
  Post,
  Body,
  Get,
  Delete,
  Param,
  Req,
} from "@nestjs/common";

import { AssetPicService } from "./asset-pic.service";
import { CreateAssetPicDto } from "./dto/create-asset-pic.dto";

@Controller("assets/assets-pic")
export class AssetPicController {

  constructor(private readonly service: AssetPicService) {}

  /* =========================================================
     CREATE SERAH TERIMA ASET
  ========================================================= */

  @Post()
  create(@Req() req, @Body() dto: CreateAssetPicDto) {
    const company_id = req.user.company_id;
    return this.service.create(company_id, dto);
  }

  /* =========================================================
     LIST PIC ASET
  ========================================================= */

  @Get()
  findAll(@Req() req) {
    const company_id = req.user.company_id;
    return this.service.findAll(company_id);
  }

  /* =========================================================
     DETAIL PIC ASET
  ========================================================= */

  @Get(":id")
  findOne(
    @Req() req,
    @Param("id") id: string,
  ) {
    const company_id = req.user.company_id;
    return this.service.findOne(company_id, id);
  }

  /* =========================================================
     DELETE / NONAKTIFKAN PIC ASET
  ========================================================= */

  @Delete(":id")
  remove(
    @Req() req,
    @Param("id") id: string,
  ) {
    const company_id = req.user.company_id;
    return this.service.remove(id);
  }

}