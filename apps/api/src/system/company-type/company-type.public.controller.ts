//============================================================================
// D:\aruna\apps\api\src\system\company-type\company-type.public.controller.ts
//============================================================================

import { Controller, Get } from "@nestjs/common";
import { CompanyTypeService } from "./company-type.service";

@Controller("settings/company-types")
export class CompanyTypePublicController {
  constructor(private readonly service: CompanyTypeService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
