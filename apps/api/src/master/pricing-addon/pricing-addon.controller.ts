//======================================================
// apps/api/src/master/pricing-addon/pricing-addon.controller.ts
//======================================================

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";

import {
  AuthGuard,
} from "@nestjs/passport";

import {
  PricingAddonService,
} from "./pricing-addon.service";

import {
  CreatePricingAddonDto,
} from "./dto/create-pricing-addon.dto";

import {
  UpdatePricingAddonDto,
} from "./dto/update-pricing-addon.dto";

import {
  AdminGuard,
} from "../../system/guards/admin.guard";


/* =====================================================
   CONTROLLER
===================================================== */

@Controller("master/pricing-addon")
export class PricingAddonController {

  constructor(
    private readonly service:
      PricingAddonService,
  ) {}


  /* ===================================================
     PUBLIC
     
     GET
     /master/pricing-addon
     
     Dipakai onboarding.
     Hanya pricing aktif.
  =================================================== */

  @Get()
  async getPublicPricing() {

    const data =
      await this.service.getPublicPricing();


    return {
      data,
    };
  }


  /* ===================================================
     ADMIN LIST
     
     GET
     /master/pricing-addon/admin/list
  =================================================== */

  @Get("admin/list")
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async findAll(
    @Query("includeInactive")
    includeInactive?: string,
  ) {

    const include =
      includeInactive !==
      "false";


    const data =
      await this.service.findAll(
        include,
      );


    return {
      data,
    };
  }


  /* ===================================================
     ADMIN DETAIL
     
     GET
     /master/pricing-addon/admin/:id
  =================================================== */

  @Get("admin/:id")
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async findOne(
    @Param("id")
    id: string,
  ) {

    const data =
      await this.service.findOne(
        id,
      );


    return {
      data,
    };
  }


  /* ===================================================
     PRICING BY MODULE
     
     GET
     /master/pricing-addon/module/:moduleId
  =================================================== */

  @Get("module/:moduleId")
  async findByModule(
    @Param("moduleId")
    moduleId: string,

    @Query("includeInactive")
    includeInactive?: string,
  ) {

    const include =
      includeInactive ===
      "true";


    const data =
      await this.service.findByModule(
        moduleId,
        include,
      );


    return {
      data,
    };
  }


  /* ===================================================
     CREATE
     
     POST
     /master/pricing-addon
     
     Admin only.
  =================================================== */

  @Post()
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async create(
    @Body()
    dto: CreatePricingAddonDto,
  ) {

    const data =
      await this.service.create(
        dto,
      );


    return {
      message:
        "Pricing addon berhasil dibuat.",

      data,
    };
  }


  /* ===================================================
     UPDATE
     
     PUT
     /master/pricing-addon/:id
  =================================================== */

  @Put(":id")
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async update(
    @Param("id")
    id: string,

    @Body()
    dto: UpdatePricingAddonDto,
  ) {

    const data =
      await this.service.update(
        id,
        dto,
      );


    return {
      message:
        "Pricing addon berhasil diperbarui.",

      data,
    };
  }


  /* ===================================================
     DEACTIVATE
     
     PATCH
     /master/pricing-addon/:id/deactivate
  =================================================== */

  @Patch(
    ":id/deactivate",
  )
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async deactivate(
    @Param("id")
    id: string,
  ) {

    const data =
      await this.service.deactivate(
        id,
      );


    return {
      message:
        "Pricing addon berhasil dinonaktifkan.",

      data,
    };
  }
}