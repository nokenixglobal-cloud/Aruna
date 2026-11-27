import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { CreateSystemTaxTypeDto, UpdateSystemTaxTypeDto } from "./system-tax-types-admin.dto";
import { SystemTaxTypesAdminService } from "./system-tax-types-admin.service";

@Controller("admin/system/tax-types")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class SystemTaxTypesAdminController {
  constructor(private readonly service: SystemTaxTypesAdminService) {}

  @Get()
  async list() {
    return { data: await this.service.list() };
  }

  @Post()
  async create(@Body() dto: CreateSystemTaxTypeDto) {
    return { data: await this.service.create(dto) };
  }

  @Put(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateSystemTaxTypeDto) {
    return { data: await this.service.update(id, dto) };
  }

  @Delete(":id")
  async remove(@Param("id") id: string) {
    return { data: await this.service.remove(id) };
  }
}
