//======================================================================
// D:\aruna\apps\api\src\system\system-security\system-security.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { MenusModule } from "./menus/menus.module";
import { PermissionsModule } from "./permissions/permissions.module";
import { RolePermissionsModule } from "./role-permissions/role-permissions.module";
import { RolesModule } from "./roles/roles.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([]),

    MenusModule,
    PermissionsModule,
    RolePermissionsModule,		
    RolesModule,


  ],
})
export class SystemSecurityModule {}