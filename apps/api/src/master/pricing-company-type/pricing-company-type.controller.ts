import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../system/guards/admin.guard";
import { PricingCompanyTypeService } from "./pricing-company-type.service";
import { CreatePricingCompanyTypeDto } from "./dto/create-pricing-company-type.dto";
import { UpdatePricingCompanyTypeDto } from "./dto/update-pricing-company-type.dto";

@Controller("master/pricing-company-types")
export class PricingCompanyTypeController {
  constructor(private readonly service: PricingCompanyTypeService) {}

  // Active prices are readable by the public setup flow.
  @Get()
  findAll() {
    return this.service.findAll(false);
  }

  @Get("admin/list")
  @UseGuards(AuthGuard("jwt-admin"), AdminGuard)
  findAllForAdmin() {
    return this.service.findAll(true);
  }

  @Post()
  @UseGuards(AuthGuard("jwt-admin"), AdminGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreatePricingCompanyTypeDto) {
    return this.service.createOrUpdate(dto);
  }

  @Patch(":id")
  @UseGuards(AuthGuard("jwt-admin"), AdminGuard)
  update(@Param("id") id: string, @Body() dto: UpdatePricingCompanyTypeDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @UseGuards(AuthGuard("jwt-admin"), AdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
