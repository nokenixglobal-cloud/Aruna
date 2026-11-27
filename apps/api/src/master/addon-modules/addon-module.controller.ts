//======================================================
// apps/api/src/master/addon-modules/addon-module.controller.ts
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
  AddonModuleService,
} from "./addon-module.service";

import {
  CreateAddonModuleDto,
} from "./dto/create-addon-module.dto";

import {
  UpdateAddonModuleDto,
} from "./dto/update-addon-module.dto";

import {
  AuthGuard,
} from "@nestjs/passport";

import {
  AdminGuard,
} from "../../system/guards/admin.guard";


/* =====================================================
   RESOLVE DTO
===================================================== */

/*
 * Tidak menggunakan CreateAddonModuleDto karena
 * endpoint ini bukan create manual.
 *
 * Endpoint ini hanya menerima module_key dari
 * core.menus.module dan optional metadata.
 */

interface ResolveAddonModuleBody {

  module_key:
    string;

  nama?:
    string;

  description?:
    string | null;

  icon?:
    string | null;

}


/* =====================================================
   CONTROLLER
===================================================== */

@Controller("master/addon-modules")
export class AddonModuleController {

  constructor(
    private readonly service:
      AddonModuleService,
  ) {}


  /* ===================================================
     PUBLIC
     
     GET
     /master/addon-modules
     
     Hanya module aktif.
     
     Cocok untuk:
     - onboarding
     - public pricing
     - frontend yang hanya
       membutuhkan module aktif
  =================================================== */

  @Get()
  async getPublicModules() {

    const data =
      await this.service.getPublicModules();


    return {
      data,
    };

  }


  /* ===================================================
     RESOLVE / GET OR CREATE
     
     POST
     /master/addon-modules/resolve
     
     SOURCE UTAMA:
     
     core.menus.module
     
     Flow:
     
     core.menus.module
          ↓
     getOrCreateByModuleKey()
          ↓
     master.addon_modules
     
     Jika sudah ada:
       return existing
     
     Jika belum ada:
       create otomatis
     
     Endpoint ini digunakan oleh
     Pricing Add-on ketika menu Level 4
     belum mempunyai registry addon module.
     
     Admin only.
  =================================================== */

  @Post("resolve")
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async resolve(
    @Body()
    body:
      ResolveAddonModuleBody,
  ) {

    const moduleKey =
      body.module_key
        ?.trim()
        .toLowerCase();


    if (
      !moduleKey
    ) {

      /*
       * Service juga melakukan validasi,
       * tetapi validasi awal di controller
       * membuat kontrak endpoint lebih jelas.
       */

      return this.service.getOrCreateByModuleKey(
        moduleKey,
      );

    }


    const data =
      await this.service.getOrCreateByModuleKey(
        moduleKey,
        {
          nama:
            body.nama,

          description:
            body.description,

          icon:
            body.icon,
        },
      );


    return {
      message:
        "Addon module berhasil di-resolve.",

      data,
    };

  }


  /* ===================================================
     ADMIN LIST
     
     GET
     /master/addon-modules/admin/list
     
     Admin only.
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
     /master/addon-modules/admin/:id
     
     Admin only.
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
     CREATE
     
     POST
     /master/addon-modules
     
     Manual create tetap tersedia.
     
     Admin only.
  =================================================== */

  @Post()
  @UseGuards(
    AuthGuard("jwt-admin"),
    AdminGuard,
  )
  async create(
    @Body()
    dto: CreateAddonModuleDto,
  ) {

    const data =
      await this.service.create(
        dto,
      );


    return {
      message:
        "Addon module berhasil dibuat.",

      data,
    };

  }


  /* ===================================================
     UPDATE
     
     PUT
     /master/addon-modules/:id
     
     Admin only.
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
    dto: UpdateAddonModuleDto,
  ) {

    const data =
      await this.service.update(
        id,
        dto,
      );


    return {
      message:
        "Addon module berhasil diperbarui.",

      data,
    };

  }


  /* ===================================================
     DEACTIVATE
     
     PATCH
     /master/addon-modules/:id/deactivate
     
     Hard delete tidak digunakan.
     
     Admin only.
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
        "Addon module berhasil dinonaktifkan.",

      data,
    };

  }

}