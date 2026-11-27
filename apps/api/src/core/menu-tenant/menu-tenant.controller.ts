//====================================================
// apps\api\src\core\menu-tenant\menu-tenant.controller.ts
//====================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
} from "@nestjs/common";

import {
  MenuTenantService,
} from "./menu-tenant.service";

import {
  CreateMenuTenantDto,
} from "./dto/create-menu-tenant.dto";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller("menu-tenant")
export class MenuTenantController {

  constructor(
    private readonly service:
      MenuTenantService,
  ) {}

  /* ===================================================
     LIST
  =================================================== */

  @Get()
  async findAll() {

    return this.service.findAll();

  }

  /* ===================================================
     DETAIL
  =================================================== */

  @Get("configuration")
  async findOne() {

    return this.service.findOne();

  }

  /* ===================================================
     SAVE / UPDATE
  =================================================== */

  @Put()
  async update(

    @Body()
    dto: CreateMenuTenantDto,

  ) {

    return this.service.update(
      dto,
    );

  }

  /* ===================================================
     DELETE ONE MENU
  =================================================== */

  @Delete(":menuId")
  async remove(

    @Param("menuId")
    menuId: string,

  ) {

    return this.service.remove(
      menuId,
    );

  }

}
