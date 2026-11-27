//============================================================================
// apps/api/src/productions/brand-configuration/brand-configuration.controller.ts
//============================================================================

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

import { BrandConfigurationService } from "./brand-configuration.service";
import { CreateBrandConfigurationDto } from "./dto/create-brand-configuration.dto";
import { UpdateBrandConfigurationDto } from "./dto/update-brand-configuration.dto";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute([
  '/dashboard/:contextUuid/konfigurasi/brands-product',
  '/dashboard/:contextUuid/persediaan/products',
])
@Controller("products")
export class BrandConfigurationController {
  constructor(
    private readonly service: BrandConfigurationService,
  ) {}

  // =====================================================
  // TENANT
  //
  // tenant_id = UUID
  // unit_uuid = NULL
  //
  // Tenant dapat:
  // - melihat brand
  // - membuat custom brand
  // - mengubah brand
  // - apply Master Brand
  // - toggle konfigurasi sendiri
  // - menghapus konfigurasi sendiri
  //
  // Tenant TIDAK mengubah data master.brands.
  // =====================================================

  @Get(
    "tenant/:tenantId/brands/configuration",
  )
  async findByTenant(
    @Param("tenantId")
    tenantId: string,
  ) {
    return this.service.findByTenant(
      tenantId,
    );
  }

  // =====================================================
  // CREATE CUSTOM TENANT BRAND
  // =====================================================

  @Post(
    "tenant/:tenantId/brands/custom",
  )
  async createCustomForTenant(
    @Param("tenantId")
    tenantId: string,

    @Body()
    dto: CreateBrandConfigurationDto,
  ) {
    return this.service.createCustomForTenant(
      tenantId,
      dto,
    );
  }

  // =====================================================
  // UPDATE TENANT BRAND
  // =====================================================

  @Put(
    "tenant/:tenantId/brands/configuration/:id",
  )
  async updateTenant(
    @Param("tenantId")
    tenantId: string,

    @Param("id")
    id: string,

    @Body()
    dto: UpdateBrandConfigurationDto,
  ) {
    return this.service.updateForTenant(
      tenantId,
      id,
      dto,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → TENANT
  //
  // Master Brand dibuat oleh System / Super Admin.
  //
  // Default TIDAK menghapus konfigurasi Tenant.
  // Default HANYA menambahkan Master Brand yang belum ada.
  //
  // tenant_id = tenantId
  // unit_uuid = NULL
  // master_brand_id = master.id
  // =====================================================

  @Post(
    "tenant/:tenantId/brands/default",
  )
  async applyMasterDefaultsForTenant(
    @Param("tenantId")
    tenantId: string,
  ) {
    return this.service.applyMasterDefaultsForTenant(
      tenantId,
    );
  }

  // =====================================================
  // TOGGLE TENANT BRAND
  //
  // Hanya mengubah is_active pada konfigurasi Tenant.
  //
  // Tidak mengubah master.brands.
  // Tidak memengaruhi Tenant lain.
  // =====================================================

  @Patch(
    "tenant/:tenantId/brands/configuration/:id/toggle",
  )
  async toggleTenant(
    @Param("tenantId")
    tenantId: string,

    @Param("id")
    id: string,
  ) {
    return this.service.toggle(
      id,
      tenantId,
    );
  }

  // =====================================================
  // DELETE TENANT BRAND
  //
  // Hanya menghapus konfigurasi milik Tenant.
  //
  // Tidak menghapus master.brands.
  // =====================================================

  @Delete(
    "tenant/:tenantId/brands/configuration/:id",
  )
  async removeTenant(
    @Param("tenantId")
    tenantId: string,

    @Param("id")
    id: string,
  ) {
    return this.service.remove(
      id,
      tenantId,
    );
  }

  // =====================================================
  // UNIT
  //
  // tenant_id = NULL
  // unit_uuid = UUID
  //
  // Unit dapat:
  // - melihat brand
  // - membuat custom brand
  // - mengubah brand
  // - apply Master Brand
  // - toggle konfigurasi sendiri
  // - menghapus konfigurasi sendiri
  //
  // Unit TIDAK mengubah data master.brands.
  // =====================================================

  @Get(
    "unit/:unitUuid/brands/configuration",
  )
  async findByUnit(
    @Param("unitUuid")
    unitUuid: string,
  ) {
    return this.service.findByUnit(
      unitUuid,
    );
  }

  // =====================================================
  // CREATE CUSTOM UNIT BRAND
  // =====================================================

  @Post(
    "unit/:unitUuid/brands/custom",
  )
  async createCustomForUnit(
    @Param("unitUuid")
    unitUuid: string,

    @Body()
    dto: CreateBrandConfigurationDto,
  ) {
    return this.service.createCustomForUnit(
      unitUuid,
      dto,
    );
  }

  // =====================================================
  // UPDATE UNIT BRAND
  // =====================================================

  @Put(
    "unit/:unitUuid/brands/configuration/:id",
  )
  async updateUnit(
    @Param("unitUuid")
    unitUuid: string,

    @Param("id")
    id: string,

    @Body()
    dto: UpdateBrandConfigurationDto,
  ) {
    return this.service.updateForUnit(
      unitUuid,
      id,
      dto,
    );
  }

  // =====================================================
  // APPLY MASTER DEFAULT → UNIT
  //
  // Master Brand dibuat oleh System / Super Admin.
  //
  // Default TIDAK menghapus konfigurasi Unit.
  // Default HANYA menambahkan Master Brand yang belum ada.
  //
  // tenant_id = NULL
  // unit_uuid = unitUuid
  // master_brand_id = master.id
  // =====================================================

  @Post(
    "unit/:unitUuid/brands/default",
  )
  async applyMasterDefaults(
    @Param("unitUuid")
    unitUuid: string,
  ) {
    return this.service.applyMasterDefaults(
      unitUuid,
    );
  }

  // =====================================================
  // TOGGLE UNIT BRAND
  //
  // Hanya mengubah is_active pada konfigurasi Unit.
  //
  // Tidak mengubah master.brands.
  // Tidak memengaruhi Unit lain.
  // =====================================================

  @Patch(
    "unit/:unitUuid/brands/configuration/:id/toggle",
  )
  async toggleUnit(
    @Param("unitUuid")
    unitUuid: string,

    @Param("id")
    id: string,
  ) {
    return this.service.toggle(
      id,
      undefined,
      unitUuid,
    );
  }

  // =====================================================
  // DELETE UNIT BRAND
  //
  // Hanya menghapus konfigurasi milik Unit.
  //
  // Tidak menghapus master.brands.
  // =====================================================

  @Delete(
    "unit/:unitUuid/brands/configuration/:id",
  )
  async removeUnit(
    @Param("unitUuid")
    unitUuid: string,

    @Param("id")
    id: string,
  ) {
    return this.service.remove(
      id,
      undefined,
      unitUuid,
    );
  }
}
