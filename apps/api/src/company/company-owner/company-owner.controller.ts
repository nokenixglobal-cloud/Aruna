//=====================================================================
// D:\aruna\apps\api\src\company\company-owner\company-owner.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from "@nestjs/common";
import { CompanyOwnerService } from "./company-owner.service";
import { CreateCompanyOwnerDto } from "./dto/create-company-owner.dto";
import { UpdateCompanyOwnerDto } from "./dto/update-company-owner.dto";

@Controller("company/owners")
export class CompanyOwnerController {
  constructor(private readonly service: CompanyOwnerService) {}

  @Get(":companyId")
  findAll(@Param("companyId") companyId: string) {
    return this.service.findAll(companyId);
  }

  @Post(":companyId")
  create(
    @Param("companyId") companyId: string,
    @Body() dto: CreateCompanyOwnerDto
  ) {
    return this.service.create(companyId, dto);
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() dto: UpdateCompanyOwnerDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.softDelete(id);
  }
}
