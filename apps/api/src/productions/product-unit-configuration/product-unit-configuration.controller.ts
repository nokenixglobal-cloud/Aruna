//==========================================================================================
// apps/api/src/productions/product-unit-configuration/product-unit-configuration.controller.ts
//==========================================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from "@nestjs/common";

import {
  ProductUnitConfigurationService,
} from "./product-unit-configuration.service";

import {
  SaveProductUnitConfigurationDto,
} from "./dto/create-configuration.dto";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute([
  '/dashboard/:contextUuid/konfigurasi/product-units',
  '/dashboard/:contextUuid/unit-konfigurasi/product-units',
  '/dashboard/:contextUuid/products',
])
@Controller("product-unit-configuration")
export class ProductUnitConfigurationController {
  constructor(
    private readonly service: ProductUnitConfigurationService,
  ) {}

  // =====================================================
  // TENANT
  //
  // Tenant = bisnis biasa.
  //
  // Scope:
  //   scope     = "tenant"
  //   tenant_id = tenantId
  //   unit_uuid = NULL
  //
  // Tenant TIDAK memiliki company_units.
  // =====================================================

  // =====================================================
  // GET TENANT CONFIGURATION
  // =====================================================

  @Get("tenant/:tenantId/product-units/configuration")
  async findByTenant(
    @Param("tenantId") tenantId: string,
  ) {
    return this.service.findByTenant(
      tenantId,
    );
  }

  // =====================================================
  // SAVE TENANT CONFIGURATION
  // =====================================================

  @Put("tenant/:tenantId/product-units/configuration")
  async saveForTenant(
    @Param("tenantId") tenantId: string,
    @Body() dto: SaveProductUnitConfigurationDto,
  ) {
    return this.service.saveForTenant(
      tenantId,
      dto,
    );
  }

  // =====================================================
  // CREATE CUSTOM TENANT PRODUCT UNIT
  // =====================================================

  @Post("tenant/:tenantId/product-units/custom")
  async createCustomForTenant(
    @Param("tenantId") tenantId: string,
    @Body()
    dto: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ) {
    return this.service.createCustomForTenant(
      tenantId,
      dto,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → TENANT
  //
  // Master Product Units
  //          │
  //          ▼
  //        Tenant
  //          │
  //          ▼
  //      tenant_id
  //
  // Behavior:
  //
  // - TIDAK menghapus configuration lama
  // - HANYA menambahkan Master yang belum ada
  // - Custom tetap dipertahankan
  // - Existing inactive tetap inactive
  // - Tidak membuat duplicate
  //
  // Hasil configuration:
  //
  //   scope = "tenant"
  //   tenant_id = tenantId
  //   unit_uuid = NULL
  //   master_product_unit_id = master.id
  // =====================================================

  @Post("tenant/:tenantId/product-units/default")
  async applyMasterDefaultsForTenant(
    @Param("tenantId") tenantId: string,
  ) {
    return this.service.applyMasterDefaultsForTenant(
      tenantId,
    );
  }

  // =====================================================
  // TOGGLE TENANT
  // =====================================================

  @Patch(
    "tenant/:tenantId/product-units/configuration/:id/toggle",
  )
  async toggleTenant(
    @Param("tenantId") tenantId: string,
    @Param("id") id: string,
  ) {
    return this.service.toggle(
      id,
      tenantId,
    );
  }

  // =====================================================
  // DELETE TENANT CONFIGURATION
  // =====================================================

  @Delete(
    "tenant/:tenantId/product-units/configuration/:id",
  )
  async removeTenant(
    @Param("tenantId") tenantId: string,
    @Param("id") id: string,
  ) {
    return this.service.remove(
      id,
      tenantId,
    );
  }

  // =====================================================
  // COMPANY UNIT
  //
  // Company memiliki company_units.
  //
  // Company Unit = unit_uuid.
  //
  // Database:
  //
  //   scope     = "unit"
  //   tenant_id = NULL
  //   unit_uuid = unitUuid
  // =====================================================

  // =====================================================
  // GET UNIT CONFIGURATION
  // =====================================================

  @Get("unit/:unitUuid/product-units/configuration")
  async findByUnit(
    @Param("unitUuid") unitUuid: string,
  ) {
    return this.service.findByUnit(
      unitUuid,
    );
  }

  // =====================================================
  // SAVE UNIT CONFIGURATION
  // =====================================================

  @Put("unit/:unitUuid/product-units/configuration")
  async saveForUnit(
    @Param("unitUuid") unitUuid: string,
    @Body() dto: SaveProductUnitConfigurationDto,
  ) {
    return this.service.saveForUnit(
      unitUuid,
      dto,
    );
  }

  // =====================================================
  // CREATE CUSTOM UNIT PRODUCT UNIT
  // =====================================================

  @Post("unit/:unitUuid/product-units/custom")
  async createCustomForUnit(
    @Param("unitUuid") unitUuid: string,
    @Body()
    dto: {
      name: string;
      symbol?: string;
      description?: string;
    },
  ) {
    return this.service.createCustomForUnit(
      unitUuid,
      dto,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → COMPANY UNIT
  //
  // Master Product Units
  //          │
  //          ▼
  //      Company Unit
  //          │
  //          ▼
  //       unit_uuid
  //
  // Behavior:
  //
  // - TIDAK menghapus configuration lama
  // - HANYA menambahkan Master yang belum ada
  // - Custom tetap dipertahankan
  // - Existing inactive tetap inactive
  // - Tidak membuat duplicate
  //
  // Hasil configuration:
  //
  //   scope = "unit"
  //   tenant_id = NULL
  //   unit_uuid = unitUuid
  //   master_product_unit_id = master.id
  // =====================================================

  @Post("unit/:unitUuid/product-units/default")
  async applyMasterDefaults(
    @Param("unitUuid") unitUuid: string,
  ) {
    return this.service.applyMasterDefaults(
      unitUuid,
    );
  }

  // =====================================================
  // TOGGLE COMPANY UNIT
  // =====================================================

  @Patch(
    "unit/:unitUuid/product-units/configuration/:id/toggle",
  )
  async toggleUnit(
    @Param("unitUuid") unitUuid: string,
    @Param("id") id: string,
  ) {
    return this.service.toggle(
      id,
      undefined,
      unitUuid,
    );
  }

  // =====================================================
  // DELETE COMPANY UNIT CONFIGURATION
  // =====================================================

  @Delete(
    "unit/:unitUuid/product-units/configuration/:id",
  )
  async removeUnit(
    @Param("unitUuid") unitUuid: string,
    @Param("id") id: string,
  ) {
    return this.service.remove(
      id,
      undefined,
      unitUuid,
    );
  }
}
