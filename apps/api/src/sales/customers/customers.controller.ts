//==============================================================
// apps/api/src/sales/customers/customers.controller.ts
//==============================================================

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
  BadRequestException,
} from "@nestjs/common";

import { CustomersService } from "./customers.service";

import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute('/dashboard/:contextUuid/bisnis-aktivitas/customer')
@Controller("companies/customers")
export class CustomersController {
  constructor(
    private readonly service: CustomersService,
  ) {}


  /* =====================================================
     GET CUSTOMERS

     TENANT:
       /companies/customers?tenant_id=XXX

     COMPANY / UNIT:
       /companies/customers?
         company_id=XXX&
         unit_uuid=YYY
  ===================================================== */

  @Get()
  async findAll(
    @Query("tenant_id")
    tenant_id?: string,

    @Query("company_id")
    company_id?: string,

    @Query("unit_uuid")
    unit_uuid?: string,

    @Query("search")
    search?: string,

    @Query("limit")
    limit?: string,
  ) {
    const tenantId =
      tenant_id?.trim() || undefined;

    const companyId =
      company_id?.trim() || undefined;

    const unitUuid =
      unit_uuid?.trim() || undefined;

    const data =
      await this.service.findAll({
        tenant_id:
          tenantId,

        company_id:
          companyId,

        unit_uuid:
          unitUuid,

        search:
          search?.trim() ||
          undefined,

        limit:
          Number(limit) || 100,
      });

    return {
      success: true,

      count:
        data.length,

      data,
    };
  }


  /* =====================================================
     GET CUSTOMER BY UNIT

     GET:
       /companies/customers/unit/:unitId
         ?company_id=XXX
  ===================================================== */

  @Get("unit/:unitId")
  async findByUnit(
    @Param("unitId")
    unitId: string,

    @Query("company_id")
    company_id?: string,

    @Query("search")
    search?: string,
  ) {
    const unitUuid =
      unitId?.trim();

    const companyId =
      company_id?.trim();

    if (!unitUuid) {
      throw new BadRequestException(
        "unit_uuid wajib diisi.",
      );
    }

    if (!companyId) {
      throw new BadRequestException(
        "company_id wajib diisi.",
      );
    }

    const data =
      await this.service.findByUnit(
        companyId,
        unitUuid,
        search?.trim() ||
          undefined,
      );

    return {
      success: true,

      count:
        data.length,

      data,
    };
  }


  /* =====================================================
     GET DETAIL

     TENANT:
       GET /companies/customers/:id?tenant_id=XXX

     COMPANY / UNIT:
       GET /companies/customers/:id
         ?company_id=XXX
         &unit_uuid=YYY
  ===================================================== */

  @Get(":id")
  async findOne(
    @Param("id")
    id: string,

    @Query("tenant_id")
    tenant_id?: string,

    @Query("company_id")
    company_id?: string,

    @Query("unit_uuid")
    unit_uuid?: string,
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    const data =
      await this.service.findOne(
        id.trim(),
        {
          tenant_id:
            tenant_id?.trim(),

          company_id:
            company_id?.trim(),

          unit_uuid:
            unit_uuid?.trim(),
        },
      );

    return {
      success: true,

      data,
    };
  }


  /* =====================================================
     CREATE

     TENANT:
       tenant_id
       company_id NULL
       unit_uuid NULL

     COMPANY / UNIT:
       tenant_id NULL
       company_id
       unit_uuid
  ===================================================== */

  @Post()
  async create(
    @Body()
    dto: CreateCustomerDto,
  ) {
    if (!dto) {
      throw new BadRequestException(
        "Data customer wajib diisi.",
      );
    }

    if (!dto.name?.trim()) {
      throw new BadRequestException(
        "name wajib diisi.",
      );
    }

    if (!dto.phone?.trim()) {
      throw new BadRequestException(
        "phone wajib diisi.",
      );
    }

    const data =
      await this.service.create({
        ...dto,

        tenant_id:
          dto.tenant_id?.trim(),

        company_id:
          dto.company_id?.trim(),

        unit_uuid:
          dto.unit_uuid?.trim(),

        name:
          dto.name.trim(),

        phone:
          dto.phone.trim(),
      });

    return {
      success: true,

      message:
        "Customer berhasil dibuat.",

      data,
    };
  }


  /* =====================================================
     UPDATE

     Ownership tidak boleh berpindah.

     TENANT:
       ?tenant_id=XXX

     COMPANY / UNIT:
       ?company_id=XXX&unit_uuid=YYY
  ===================================================== */

  @Put()
  async update(
    @Body()
    dto: UpdateCustomerDto,

    @Query("tenant_id")
    tenant_id?: string,

    @Query("company_id")
    company_id?: string,

    @Query("unit_uuid")
    unit_uuid?: string,
  ) {
    if (!dto) {
      throw new BadRequestException(
        "Data customer wajib diisi.",
      );
    }

    if (!dto.id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    const scopeTenantId =
      tenant_id?.trim();

    const scopeCompanyId =
      company_id?.trim();

    const scopeUnitUuid =
      unit_uuid?.trim();

    const data =
      await this.service.update({
        ...dto,

        id:
          dto.id.trim(),

        tenant_id:
          scopeTenantId ??
          dto.tenant_id?.trim(),

        company_id:
          scopeCompanyId ??
          dto.company_id?.trim(),

        unit_uuid:
          scopeUnitUuid ??
          dto.unit_uuid?.trim(),

        name:
          dto.name !== undefined
            ? dto.name.trim()
            : undefined,

        phone:
          dto.phone !== undefined
            ? dto.phone.trim()
            : undefined,
      });

    return {
      success: true,

      message:
        "Customer berhasil diperbarui.",

      data,
    };
  }


  /* =====================================================
     TOGGLE STATUS

     TENANT:
       PATCH /companies/customers/:id/toggle
         ?tenant_id=XXX

     COMPANY / UNIT:
       PATCH /companies/customers/:id/toggle
         ?company_id=XXX
         &unit_uuid=YYY
  ===================================================== */

  @Patch(":id/toggle")
  async toggle(
    @Param("id")
    id: string,

    @Body("is_active")
    is_active: boolean,

    @Query("tenant_id")
    tenant_id?: string,

    @Query("company_id")
    company_id?: string,

    @Query("unit_uuid")
    unit_uuid?: string,
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    if (
      is_active !== true &&
      is_active !== false
    ) {
      throw new BadRequestException(
        "is_active harus berupa boolean.",
      );
    }

    const data =
      await this.service.toggle(
        id.trim(),

        {
          is_active,
        },

        {
          tenant_id:
            tenant_id?.trim(),

          company_id:
            company_id?.trim(),

          unit_uuid:
            unit_uuid?.trim(),
        },
      );

    return {
      success: true,

      message:
        "Status customer diperbarui.",

      data,
    };
  }


  /* =====================================================
     DELETE

     Soft delete.

     TENANT:
       DELETE /companies/customers/:id
         ?tenant_id=XXX

     COMPANY / UNIT:
       DELETE /companies/customers/:id
         ?company_id=XXX
         &unit_uuid=YYY
  ===================================================== */

  @Delete(":id")
  async remove(
    @Param("id")
    id: string,

    @Query("tenant_id")
    tenant_id?: string,

    @Query("company_id")
    company_id?: string,

    @Query("unit_uuid")
    unit_uuid?: string,
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi.",
      );
    }

    const result =
      await this.service.remove(
        id.trim(),

        {
          tenant_id:
            tenant_id?.trim(),

          company_id:
            company_id?.trim(),

          unit_uuid:
            unit_uuid?.trim(),
        },
      );

    return {
      ...result,

      message:
        "Customer berhasil dihapus.",
    };
  }
}
