//=================================================================
// apps\api\src\system\system-security\permissions\permissions.controller.ts
//=================================================================

import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { PermissionsService } from "./permissions.service";
import { CreatePermissionDto } from "./dto/create-permission.dto";

@Controller("admin/system-security/permissions")
export class PermissionsController {
  constructor(private readonly service: PermissionsService) {}

  /* ======================================================
     GROUPED (UNTUK HALAMAN PERMISSION REGISTRY)
     GET /admin/system-security/permissions/full
  ====================================================== */
  @Get("full")
  @HttpCode(HttpStatus.OK)
  async findAllGrouped() {
    return await this.service.findAllGrouped();
  }

  /* ======================================================
     FLAT (OPTIONAL DEBUG / INTERNAL)
  ====================================================== */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAllFlat() {
    return await this.service.findAll();
  }

  /* ======================================================
     CREATE ACTION
  ====================================================== */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreatePermissionDto) {
    return await this.service.create(dto);
  }

  /* ======================================================
     TOGGLE ACTIVE
  ====================================================== */
  @Patch(":id")
  @HttpCode(HttpStatus.OK)
  async toggle(
    @Param("id", ParseIntPipe) id: number,
    @Body("is_active") isActive: boolean,
  ) {
    return await this.service.toggle(id, Boolean(isActive));
  }

  /* ======================================================
     DELETE
  ====================================================== */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async remove(@Param("id", ParseIntPipe) id: number) {
    return await this.service.remove(id);
  }
}