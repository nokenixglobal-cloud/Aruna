//===========================================================================
// D:\aruna\apps\api\src\sales\customer-types\customer-types.controller.ts
//===========================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  BadRequestException,
} from "@nestjs/common";

import { CustomerTypesService } from "./customer-types.service";
import { CreateCustomerTypeDto } from "./dto/create-customer-type.dto";
import { UpdateCustomerTypeDto } from "./dto/update-customer-type.dto";

@Controller("customer-types")
export class CustomerTypesController {
  constructor(private readonly service: CustomerTypesService) {}

  /* ================= GET ALL ================= */
  @Get()
  async findAll(@Query("unit_uuid") unit_uuid: string) {
    if (!unit_uuid) {
      throw new BadRequestException("unit_uuid wajib diisi");
    }

    const data = await this.service.findAll(unit_uuid);

    return {
      success: true,
      data,
    };
  }

  /* ================= CREATE ================= */
  @Post()
  async create(@Body() dto: CreateCustomerTypeDto) {
    if (!dto?.unit_uuid) {
      throw new BadRequestException("unit_uuid wajib diisi");
    }

    const data = await this.service.create(dto);

    return {
      success: true,
      message: "Customer type berhasil dibuat",
      data,
    };
  }

  /* ================= UPDATE ================= */
  @Put()
  async update(@Body() dto: UpdateCustomerTypeDto) {
    if (!dto?.id) {
      throw new BadRequestException("id wajib diisi");
    }

    const data = await this.service.update(dto);

    return {
      success: true,
      message: "Customer type berhasil diupdate",
      data,
    };
  }

  /* ================= DELETE ================= */
  @Delete(":id")
  async remove(@Param("id") id: string) {
    if (!id) {
      throw new BadRequestException("id wajib diisi");
    }

    await this.service.remove(id);

    return {
      success: true,
      message: "Customer type berhasil dihapus",
    };
  }
}