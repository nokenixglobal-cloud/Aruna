//===========================================================================
// apps\api\src\sales\customer-types\customer-types.controller.ts
//===========================================================================

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from "@nestjs/common";

import { CustomerTypesService } from "./customer-types.service";
import { CreateCustomerTypeDto } from "./dto/create-customer-type.dto";
import { UpdateCustomerTypeDto } from "./dto/update-customer-type.dto";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute('/dashboard/:contextUuid/konfigurasi/customer-types')
@Controller("customer-types")
export class CustomerTypesController {
  constructor(
    private readonly service: CustomerTypesService,
  ) {}

  /* =====================================================
     GET ALL

     COMPANY:
       GET /customer-types?company_id=xxx

     UNIT:
       GET /customer-types?company_id=xxx&unit_uuid=xxx

     UNIT mendapatkan:
       - Customer Type global Company
       - Customer Type khusus Unit

     TENANT:
       GET /customer-types?tenant_id=xxx

       Tenant mendapatkan:
       - Customer Type milik Tenant
  ===================================================== */

  @Get()
  async findAll(
    @Query("company_id") companyId?: string,
    @Query("tenant_id") tenantId?: string,
    @Query("unit_uuid") unitUuid?: string,
  ) {
    if (
      (!companyId && !tenantId) ||
      (companyId && tenantId)
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
      );
    }

    if (tenantId && unitUuid) {
      throw new BadRequestException(
        "Tenant tidak memiliki unit. unit_uuid tidak boleh digunakan.",
      );
    }

    const data =
      await this.service.findAll(
        companyId || null,
        tenantId || null,
        unitUuid || null,
      );

    return {
      success: true,
      data,
    };
  }

  /* =====================================================
     GET ONE

     COMPANY:
       GET /customer-types/:id?company_id=xxx

     TENANT:
       GET /customer-types/:id?tenant_id=xxx
  ===================================================== */

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Query("company_id") companyId?: string,
    @Query("tenant_id") tenantId?: string,
  ) {
    if (!id) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    if (
      (!companyId && !tenantId) ||
      (companyId && tenantId)
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
      );
    }

    const data =
      await this.service.findOne(
        id,
        companyId || null,
        tenantId || null,
      );

    return {
      success: true,
      data,
    };
  }

  /* =====================================================
     CREATE

     COMPANY:

       company_id = UUID
       tenant_id  = null

       unit_uuid = null
       → Customer Type global Company

       unit_uuid = UUID
       → Customer Type khusus Unit

     TENANT:

       tenant_id  = UUID
       company_id = null
       unit_uuid  = null
  ===================================================== */

  @Post()
  async create(
    @Body() dto: CreateCustomerTypeDto,
  ) {
    if (
      (!dto?.company_id && !dto?.tenant_id) ||
      (dto?.company_id && dto?.tenant_id)
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
      );
    }

    if (
      dto?.tenant_id &&
      dto?.unit_uuid
    ) {
      throw new BadRequestException(
        "Tenant tidak memiliki unit. unit_uuid tidak boleh diisi.",
      );
    }

    if (!dto?.name?.trim()) {
      throw new BadRequestException(
        "name wajib diisi.",
      );
    }

    const data =
      await this.service.create(dto);

    return {
      success: true,
      message:
        "Customer type berhasil dibuat.",
      data,
    };
  }

  /* =====================================================
     UPDATE

     Ownership tetap:

       Company → company_id
       Tenant  → tenant_id

     Ownership tidak dapat dipindahkan.
  ===================================================== */

  @Put()
  async update(
    @Body() dto: UpdateCustomerTypeDto,
  ) {
    if (!dto?.id) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    if (
      dto.company_id === undefined &&
      dto.tenant_id === undefined
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi.",
      );
    }

    if (
      dto.company_id &&
      dto.tenant_id
    ) {
      throw new BadRequestException(
        "company_id dan tenant_id tidak boleh diisi bersamaan.",
      );
    }

    if (
      dto.tenant_id &&
      dto.unit_uuid
    ) {
      throw new BadRequestException(
        "Tenant tidak memiliki unit. unit_uuid tidak boleh diisi.",
      );
    }

    if (
      dto.name !== undefined &&
      !dto.name.trim()
    ) {
      throw new BadRequestException(
        "name tidak boleh kosong.",
      );
    }

    const data =
      await this.service.update(dto);

    return {
      success: true,
      message:
        "Customer type berhasil diupdate.",
      data,
    };
  }

  /* =====================================================
     DELETE

     COMPANY:
       DELETE /customer-types/:id?company_id=xxx

     TENANT:
       DELETE /customer-types/:id?tenant_id=xxx
  ===================================================== */

  @Delete(":id")
  async remove(
    @Param("id") id: string,
    @Query("company_id") companyId?: string,
    @Query("tenant_id") tenantId?: string,
  ) {
    if (!id) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    if (
      (!companyId && !tenantId) ||
      (companyId && tenantId)
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
      );
    }

    await this.service.remove(
      id,
      companyId || null,
      tenantId || null,
    );

    return {
      success: true,
      message:
        "Customer type berhasil dihapus.",
    };
  }
}
