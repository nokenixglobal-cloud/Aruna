//=======================================================================================
// apps\api\src\system\system-security\role-permissions\role-permissions.controller.ts
//=======================================================================================

import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  Query,
  BadRequestException,
} from "@nestjs/common";
import { RolePermissionsService } from "./role-permissions.service";
import { CreateRolePermissionDto } from "./dto/create-role-permission.dto";

@Controller("admin/system-security/role-permissions")
export class RolePermissionsController {
  constructor(
    private readonly service: RolePermissionsService,
  ) {}

  /* =========================================================
     GET → Ambil semua permission berdasarkan role_id
     Example:
     GET /admin/system-security/role-permissions?role_id=uuid
  ========================================================= */
  @Get()
  async findByRole(@Query("role_id") role_id: string) {
    if (!role_id) return [];
    return this.service.findAllByRole(role_id);
  }

  /* =========================================================
     POST → Assign permission ke role
  ========================================================= */
  @Post()
  async create(@Body() dto: CreateRolePermissionDto) {
    if (!dto.role_id || !dto.permission_id) {
      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );
    }

    return this.service.create(dto);
  }

  /* =========================================================
     DELETE → Remove by composite key (RECOMMENDED)
     Body:
     {
       role_id: string,
       permission_id: number
     }
  ========================================================= */
  @Delete()
  async removeByComposite(
    @Body() dto: CreateRolePermissionDto,
  ) {
    if (!dto.role_id || !dto.permission_id) {
      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );
    }

    return this.service.removeByComposite(
      dto.role_id,
      dto.permission_id,
    );
  }

  /* =========================================================
     DELETE → Remove by ID (legacy support)
     DELETE /:id
  ========================================================= */
  @Delete(":id")
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}