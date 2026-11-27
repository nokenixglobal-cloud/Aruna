//========================================
// apps\api\src\core\roles\roles.module.ts
//========================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  RoleEntity,
} from "./entities/role.entity";

import {
  RoleScopeEntity,
} from "../role-scopes/entities/role-scope.entity";

import {
  RolesService,
} from "./roles.service";

import {
  RolesController,
} from "./roles.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RoleEntity,
      RoleScopeEntity,
    ]),
  ],

  controllers: [
    RolesController,
  ],

  providers: [
    RolesService,
  ],

  exports: [
    TypeOrmModule,
    RolesService,
  ],
})
export class RolesModule {}