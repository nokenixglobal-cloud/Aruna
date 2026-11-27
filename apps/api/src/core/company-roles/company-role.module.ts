// ======================================================================
// apps/api/src/core/company-roles/company-role.module.ts
// ======================================================================

import {
  Module,
} from "@nestjs/common";

import {
  CompanyRoleController,
} from "./company-role.controller";

import {
  CompanyRoleService,
} from "./company-role.service";


// ======================================================================
// MODULE
// ======================================================================

@Module({
  controllers: [
    CompanyRoleController,
  ],

  providers: [
    CompanyRoleService,
  ],

  exports: [
    CompanyRoleService,
  ],
})
export class CompanyRoleModule {}