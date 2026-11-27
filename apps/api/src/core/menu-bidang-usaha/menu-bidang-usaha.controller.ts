//=====================================================================
// apps/api/src/core/menu_bidang_usaha/menu-bidang-usaha.controller.ts
//=====================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
} from "@nestjs/common";

import { MenuBidangUsahaService } from "./menu-bidang-usaha.service";

import { CreateMenuBidangUsahaDto } from "./dto/create-menu-bidang-usaha.dto";

@Controller("menu-bidang-usaha")
export class MenuBidangUsahaController {

  constructor(

    private readonly service: MenuBidangUsahaService,

  ) {}

  /* =====================================================
     LIST
  ===================================================== */

  @Get()
  async findAll() {

    return this.service.findAll();

  }

  /* =====================================================
     DETAIL
  ===================================================== */

  @Get(":bidangUsahaId")
  async findOne(

    @Param("bidangUsahaId")
    bidangUsahaId: string,

  ) {

    return this.service.findOne(
      bidangUsahaId,
    );

  }

  /* =====================================================
     SAVE / UPDATE
  ===================================================== */

  @Put(":bidangUsahaId")
  async update(

    @Param("bidangUsahaId")
    bidangUsahaId: string,

    @Body()
    dto: CreateMenuBidangUsahaDto,

  ) {

    return this.service.update(
      bidangUsahaId,
      dto,
    );

  }

  /* =====================================================
     DELETE ONE
  ===================================================== */

  @Delete(":bidangUsahaId/:menuId")
  async remove(

    @Param("bidangUsahaId")
    bidangUsahaId: string,

    @Param("menuId")
    menuId: string,

  ) {

    return this.service.remove(
      bidangUsahaId,
      menuId,
    );

  }

}