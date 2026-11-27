//=======================================================================================
// apps/api/src/productions/product-types-configuration/product-types-configuration.controller.ts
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

import { ProductTypesConfigurationService } from "./product-types-configuration.service";
import { CreateProductTypeConfigurationDto } from "./dto/create-product-types-configuration.dto";
import { UpdateProductTypeConfigurationDto } from "./dto/update-product-types-configuration.dto";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute([
  '/dashboard/:contextUuid/konfigurasi/konfigurasi-produk',
  '/dashboard/:contextUuid/persediaan/products',
])
@Controller("productions/product-types-configuration")
export class ProductTypesConfigurationController {
  constructor(
    private readonly service: ProductTypesConfigurationService,
  ) {}

  @Get()
  findAll(
    @Query("tenant_id") tenantId?: string,
    @Query("company_id") companyId?: string,
    @Query("unit_uuid") unitUuid?: string,
    @Query("product_category_configuration_id")
    productCategoryConfigurationId?: string,
  ) {
    return this.service.findAll(
      tenantId,
      companyId,
      unitUuid,
      productCategoryConfigurationId,
    );
  }

  @Get("tenant/:tenantId")
  findForTenant(@Param("tenantId") tenantId: string) {
    return this.service.findForTenant(tenantId);
  }

  @Get("unit/:unitUuid")
  findForUnit(@Param("unitUuid") unitUuid: string) {
    return this.service.findForUnit(unitUuid);
  }

  @Get("category/:categoryConfigurationId")
  findByCategory(
    @Param("categoryConfigurationId")
    categoryConfigurationId: string,
  ) {
    return this.service.findByCategory(categoryConfigurationId);
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.service.findById(id);
  }

  @Post()
  create(@Body() dto: CreateProductTypeConfigurationDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateProductTypeConfigurationDto,
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(@Param("id") id: string) {
    return this.service.toggle(id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
