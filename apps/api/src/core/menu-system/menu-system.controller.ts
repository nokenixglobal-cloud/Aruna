//=====================================================================
// apps/api/src/core/menu_system/menu-system.controller.ts
//=====================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
} from "@nestjs/common";

import {
  MenuSystemService,
} from "./menu-system.service";

import {
  CreateMenuSystemDto,
} from "./dto/create-menu-system.dto";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller("menu-system")
export class MenuSystemController {

  constructor(
    private readonly service:
      MenuSystemService,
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
    dto: CreateMenuSystemDto,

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