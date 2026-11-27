// ======================================================================
// apps/api/src/core/company-roles/company-role.controller.ts
// ======================================================================

import {
  Controller,
  Get,
  Param,
  BadRequestException,
} from "@nestjs/common";

import {
  CompanyRoleService,
} from "./company-role.service";


// ======================================================================
// CONTROLLER
// ======================================================================

@Controller(
  "core/company-roles",
)
export class CompanyRoleController {

  constructor(
    private readonly companyRoleService:
      CompanyRoleService,
  ) {}


  // ====================================================================
  // GET COMPANY ROLES
  //
  // GET /core/company-roles/company/:companyId
  //
  // Response:
  //
  // {
  //   data: [...]
  // }
  // ====================================================================

  @Get(
    "company/:companyId",
  )
  async getCompanyRoles(
    @Param("companyId")
    companyId: string,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        "Company ID wajib diisi",
      );
    }


    const roles =
      await this.companyRoleService.findByCompanyId(
        companyId,
      );


    return {
      data:
        roles,
    };

  }

}