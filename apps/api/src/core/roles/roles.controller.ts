//============================================
// apps\api\src\core\roles\roles.controller.ts
//============================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from "@nestjs/common";

import {
  RolesService,
} from "./roles.service";

import {
  CreateRoleDto,
} from "./dto/create-role.dto";

@Controller("core/roles")
export class RolesController {
  constructor(
    private readonly service:
      RolesService,
  ) {}

  // =========================================================
  // OPTIONS
  // =========================================================

  @Get("options")
  getOptions() {
    return this.service.getOptions();
  }

  // =========================================================
  // SYSTEM ROLE OPTIONS
  // =========================================================

  @Get("system-options")
  getSystemRoleOptions() {
    return this.service.getSystemRoleOptions();
  }


  // =========================================================
  // LIST
  // =========================================================

  @Get()
  findAll(
    @Query("search")
    search?: string,

    @Query("scope_id")
    scope_id?: string,

    @Query("status")
    status?: string,
  ) {
    return this.service.findAll({
      search,
      scope_id,
      status,
    });
  }

  // =========================================================
  // CREATE
  // =========================================================

  @Post()
  create(
    @Body()
    dto: CreateRoleDto,
  ) {
    return this.service.create(
      dto,
    );
  }

  // =========================================================
  // UPDATE
  // =========================================================

  @Put(":id")
  update(
    @Param("id")
    id: string,

    @Body()
    dto: CreateRoleDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  // =========================================================
  // TOGGLE
  // =========================================================

  @Patch(":id/toggle")
  toggle(
    @Param("id")
    id: string,

    @Body()
    body: {
      is_active: boolean;
    },
  ) {
    return this.service.toggle(
      id,
      body.is_active,
    );
  }

  // =========================================================
  // DELETE
  // =========================================================

  @Delete(":id")
  remove(
    @Param("id")
    id: string,
  ) {
    return this.service.remove(
      id,
    );
  }
}