//==================================================================
// apps\api\src\core\role-permissions\role-permissions.controller.ts
//==================================================================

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

import {
  RolePermissionsService,
} from "./role-permissions.service";

import {
  CreateRolePermissionDto,
} from "./dto/create-role-permission.dto";


@Controller("core/role-permissions")
export class RolePermissionsController {

  constructor(
    private readonly service:
      RolePermissionsService,
  ) {}


  /* =========================================================
     GET → ROLE PERMISSION SUMMARY

     Digunakan oleh halaman utama:

     /admin/konfigurasi/role-permissions

     Contoh:

     GET /core/role-permissions/summary

     Response:

     [
       {
         role_id: "...",
         role_name: "Super Admin",
         total_permissions: 42,
         assigned_permissions: 42,
         unassigned_permissions: 0,
         total_features: 15,
         configured_features: 15,
         configuration_percentage: 100
       }
     ]
  ========================================================= */

  @Get("summary")
  async getSummary() {

    return this.service.getSummary();

  }


  /* =========================================================
     GET → AMBIL SEMUA PERMISSION BERDASARKAN ROLE_ID

     Example:

     GET /core/role-permissions?role_id=uuid
  ========================================================= */

  @Get()
  async findByRole(
    @Query("role_id")
    role_id: string,
  ) {

    if (!role_id) {

      return [];

    }

    return this.service.findAllByRole(
      role_id,
    );

  }


  /* =========================================================
     POST → ASSIGN PERMISSION KE ROLE
  ========================================================= */

  @Post()
  async create(
    @Body()
    dto: CreateRolePermissionDto,
  ) {

    if (
      !dto.role_id ||
      !dto.permission_id
    ) {

      throw new BadRequestException(
        "role_id dan permission_id wajib diisi",
      );

    }

    return this.service.create(
      dto,
    );

  }


  /* =========================================================
     DELETE → REMOVE BY COMPOSITE KEY

     Body:

     {
       role_id: string,
       permission_id: number
     }

     Ini merupakan cara utama untuk
     revoke permission.
  ========================================================= */

  @Delete()
  async removeByComposite(
    @Body()
    dto: CreateRolePermissionDto,
  ) {

    if (
      !dto.role_id ||
      !dto.permission_id
    ) {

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
     DELETE → REMOVE BY ID

     Legacy support:

     DELETE /core/role-permissions/:id
  ========================================================= */

  @Delete(":id")
  async remove(
    @Param(
      "id",
      ParseIntPipe,
    )
    id: number,
  ) {

    return this.service.remove(
      id,
    );

  }

}