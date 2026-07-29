//===========================================================================
// D:\aruna\apps\api\src\assets\asset-locations\asset-locations.controller.ts
//===========================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
} from "@nestjs/common";

import { Request } from "express";

import { AssetLocationsService } from "./asset-locations.service";
import { CreateAssetLocationDto } from "./dto/create-asset-location.dto";
import { UpdateAssetLocationDto } from "./dto/update-asset-location.dto";

@Controller("assets/asset-locations")
export class AssetLocationsController {

  constructor(
    private readonly service: AssetLocationsService,
  ) {}

  private getCompanyId(req: Request): string {
    const user = req.user as any;

    return (
      user?.company_id ||
      user?.companyId ||
      user?.company?.id
    );
  }

  @Get()
  findAll(@Req() req: Request) {
  
  console.log(req.user);
  
    return this.service.findAll(
      this.getCompanyId(req),
    );
  }

  @Get(":id")
  findOne(
    @Param("id") id: string,
    @Req() req: Request,
  ) {
    return this.service.findOne(
      id,
      this.getCompanyId(req),
    );
  }

  @Post()
  create(
    @Body() body: CreateAssetLocationDto,
    @Req() req: Request,
  ) {
    return this.service.create(
      this.getCompanyId(req),
      body,
    );
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() body: UpdateAssetLocationDto,
    @Req() req: Request,
  ) {
    return this.service.update(
      id,
      this.getCompanyId(req),
      body,
    );
  }

  @Delete(":id")
  remove(
    @Param("id") id: string,
    @Req() req: Request,
  ) {
    return this.service.remove(
      id,
      this.getCompanyId(req),
    );
  }

}