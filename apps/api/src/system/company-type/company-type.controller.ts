//=====================================================================
// D:\aruna\apps\api\src\system\company-type\company-type.controller.ts
//=====================================================================


import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";
import { CompanyTypeService } from "./company-type.service";
import { AdminGuard } from "../admin/admin.guard";

@Controller("system/settings/company-types")
@UseGuards(AdminGuard)
export class CompanyTypeController {
  constructor(private readonly service: CompanyTypeService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Post(":id")
  delete(@Param("id") id: string) {
    return this.service.delete(id);
  }
}
