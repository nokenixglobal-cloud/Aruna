//=====================================================================
// apps\api\src\company\company-supplier\company-supplier.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
} from "@nestjs/common";

import { CompanySupplierService } from "./company-supplier.service";
import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { UpdateSupplierDto } from "./dto/update-supplier.dto";

@Controller("companies/suppliers")
export class CompanySupplierController {
  constructor(private readonly service: CompanySupplierService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.user.company_id);
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateSupplierDto) {
    return this.service.create(req.user.company_id, dto);
  }

  @Put()
  update(@Req() req: any, @Body() dto: UpdateSupplierDto) {
    return this.service.update(req.user.company_id, dto);
  }

  @Delete(":id")
  remove(@Req() req: any, @Param("id") id: string) {
    return this.service.remove(req.user.company_id, id);
  }
}
