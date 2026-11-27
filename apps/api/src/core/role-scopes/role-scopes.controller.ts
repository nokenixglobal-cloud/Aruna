//========================================================
// apps\api\src\core\role-scopes\role-scopes.controller.ts
//========================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from "@nestjs/common";

import {
  RoleScopesService,
} from "./role-scopes.service";

import {
  CreateRoleScopeDto,
} from "./dto/create-role-scope.dto";

import {
  UpdateRoleScopeDto,
} from "./dto/update-role-scope.dto";


@Controller("core/role-scopes")
export class RoleScopesController {

  constructor(
    private readonly service:
      RoleScopesService,
  ) {}


  // =========================================================
  // LIST
  // =========================================================

  @Get()
  findAll() {
    return this.service.findAll();
  }


  // =========================================================
  // ACTIVE
  // =========================================================

  @Get("active")
  findActive() {
    return this.service.findActive();
  }


  // =========================================================
  // FIND BY CODE
  //
  // Contoh:
  // GET /core/role-scopes/code/COMPANY
  // =========================================================

  @Get("code/:code")
  findByCode(
    @Param("code")
    code: string,
  ) {
    return this.service.findByCode(
      code,
    );
  }


  // =========================================================
  // FIND ACTIVE BY CODE
  //
  // Contoh:
  // GET /core/role-scopes/code/COMPANY/active
  // =========================================================

  @Get("code/:code/active")
  findActiveByCode(
    @Param("code")
    code: string,
  ) {
    return this.service.findActiveByCode(
      code,
    );
  }


  // =========================================================
  // FIND BY ID
  // =========================================================

  @Get(":id")
  findOne(
    @Param("id")
    id: string,
  ) {
    return this.service.findOne(
      id,
    );
  }


  // =========================================================
  // CREATE
  // =========================================================

  @Post()
  create(
    @Body()
    dto: CreateRoleScopeDto,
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
    dto: UpdateRoleScopeDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }


  // =========================================================
  // PATCH
  // =========================================================

  @Patch(":id")
  patch(
    @Param("id")
    id: string,

    @Body()
    dto: UpdateRoleScopeDto,
  ) {
    return this.service.update(
      id,
      dto,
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