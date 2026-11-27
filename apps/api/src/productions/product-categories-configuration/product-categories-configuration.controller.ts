//=======================================================================================
// apps/api/src/productions/product-categories-configuration/product-categories-configuration.controller.ts
//=======================================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from "@nestjs/common";

import { ProductCategoriesConfigurationService } from "./product-categories-configuration.service";

import { CreateProductCategoryConfigurationDto } from "./dto/create-product-category-configuration.dto";

import { UpdateProductCategoryConfigurationDto } from "./dto/update-product-category-configuration.dto";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute([
  '/dashboard/:contextUuid/konfigurasi/konfigurasi-produk',
  '/dashboard/:contextUuid/persediaan/products',
])
@Controller("productions/product-categories-configuration")
export class ProductCategoriesConfigurationController {
  constructor(
    private readonly service: ProductCategoriesConfigurationService,
  ) {}

  // ============================================================
  // GET ALL
  // ============================================================

  @Get()
  findAll(
    @Query("tenant_id") tenantId?: string,
    @Query("company_id") companyId?: string,
    @Query("unit_uuid") unitUuid?: string,
  ) {
    return this.service.findAll(
      tenantId,
      companyId,
      unitUuid,
    );
  }

  // ============================================================
  // GET FOR TENANT
  // ============================================================

  @Get("tenant/:tenantId")
  findForTenant(
    @Param("tenantId") tenantId: string,
  ) {
    return this.service.findForTenant(
      tenantId,
    );
  }

  // ============================================================
  // GET FOR UNIT
  // ============================================================

  @Get("unit/:unitUuid")
  findForUnit(
    @Param("unitUuid") unitUuid: string,
  ) {
    return this.service.findForUnit(
      unitUuid,
    );
  }

  // ============================================================
  // GET BY ID
  // ============================================================

  @Get(":id")
  findById(
    @Param("id") id: string,
  ) {
    return this.service.findById(id);
  }

  // ============================================================
  // CREATE
  // ============================================================

  @Post()
  create(
    @Body() dto: CreateProductCategoryConfigurationDto,
  ) {
    return this.service.create(dto);
  }

  // ============================================================
  // UPDATE
  // ============================================================

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateProductCategoryConfigurationDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  // ============================================================
  // TOGGLE
  // ============================================================

  @Patch(":id/toggle")
  toggle(
    @Param("id") id: string,
  ) {
    return this.service.toggle(id);
  }

  // ============================================================
  // DELETE
  // ============================================================

  @Delete(":id")
  remove(
    @Param("id") id: string,
  ) {
    return this.service.remove(id);
  }
}
