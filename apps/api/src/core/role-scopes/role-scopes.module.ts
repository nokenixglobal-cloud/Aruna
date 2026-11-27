//====================================================
// apps\api\src\core\role-scopes\role-scopes.module.ts
//====================================================

import {
  Module,
} from "@nestjs/common";

import {
  TypeOrmModule,
} from "@nestjs/typeorm";

import {
  RoleScopeEntity,
} from "./entities/role-scope.entity";

import {
  RoleScopesController,
} from "./role-scopes.controller";

import {
  RoleScopesService,
} from "./role-scopes.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RoleScopeEntity,
    ]),
  ],

  controllers: [
    RoleScopesController,
  ],

  providers: [
    RoleScopesService,
  ],

  exports: [
    RoleScopesService,
    TypeOrmModule,
  ],
})
export class RoleScopesModule {}