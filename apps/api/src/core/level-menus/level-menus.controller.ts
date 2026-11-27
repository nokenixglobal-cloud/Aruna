//======================================================
// apps/api/src/core/level-menus/level-menus.controller.ts
//======================================================

import {

  Controller,

  Get,

  Post,

  Delete,

  Body,

  Param,

  ParseIntPipe,

} from "@nestjs/common";

import {

  LevelMenusService,

} from "./level-menus.service";

import {

  CreateLevelMenuDto,

} from "./dto/create-level-menu.dto";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller("core/level-menus")

export class LevelMenusController {

  constructor(

    private readonly service:
      LevelMenusService,

  ) {}

  /* =====================================================
     GET ALL
  ===================================================== */

  @Get()

  findAll() {

    return this.service.findAll();

  }

  /* =====================================================
     CREATE
  ===================================================== */

  @Post()

  create(

    @Body()
    dto: CreateLevelMenuDto,

  ) {

    return this.service.create(
      dto,
    );

  }

  /* =====================================================
     DELETE
  ===================================================== */

  @Delete(":level")

  remove(

    @Param(
      "level",
      ParseIntPipe,
    )
    level: number,

  ) {

    return this.service.remove(
      level,
    );

  }

}