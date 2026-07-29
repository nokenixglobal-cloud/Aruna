//==============================================================
// D:\aruna\apps\api\src\sales\customers\customers.controller.ts
//==============================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Patch,
  BadRequestException,
} from "@nestjs/common";

import { CustomersService } from "./customers.service";
import { CreateCustomerDto } from "./dto/create-customer.dto";

@Controller("customers")
export class CustomersController {
  constructor(private readonly service: CustomersService) {}

  /* ================= GET ALL ================= */
  @Get()
  async findAll(
    @Query("unit_uuid") unit_uuid: string,
    @Query("tenant_id") tenant_id?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string
  ) {
    if (!unit_uuid) {
      throw new BadRequestException("unit_uuid wajib diisi");
    }

    const data = await this.service.findAll({
      unit_uuid,
      search,
      limit: Number(limit) || 100,
    });

    return {
      success: true,
      count: data.length,
      data,
    };
  }

  /* ================= CREATE ================= */
  @Post()
  async create(@Body() dto: CreateCustomerDto) {
    if (!dto?.unit_uuid) {
      throw new BadRequestException("unit_uuid wajib diisi");
    }

    const data = await this.service.create(dto);

    return {
      success: true,
      message: "Customer berhasil dibuat",
      data,
    };
  }

	@Get("/unit/:unitId")
	findByUnit(
		@Param("unitId") unitId: string,
		@Query("search") search?: string
	) {
		return this.service.findByUnit(unitId, search);
	}

  /* ================= TOGGLE ================= */
  @Patch(":id/toggle")
  async toggle(
    @Param("id") id: string,
    @Body("is_active") is_active: boolean
  ) {
    if (!id) {
      throw new BadRequestException("id wajib diisi");
    }

    const data = await this.service.toggle(id, { is_active });

    return {
      success: true,
      message: "Status customer diperbarui",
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
      message: "Customer berhasil dihapus",
    };
  }
}