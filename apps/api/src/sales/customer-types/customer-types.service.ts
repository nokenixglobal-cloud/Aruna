//===========================================================================
// apps\api\src\sales\customer-types\customer-types.service.ts
//===========================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CustomerType } from "./entities/customer-type.entity";
import { CreateCustomerTypeDto } from "./dto/create-customer-type.dto";
import { UpdateCustomerTypeDto } from "./dto/update-customer-type.dto";

@Injectable()
export class CustomerTypesService {
  constructor(
    @InjectRepository(CustomerType)
    private readonly repo: Repository<CustomerType>,
  ) {}

  /* =====================================================
     FIND ALL

     COMPANY:
       - company_id wajib
       - tenant_id tidak digunakan
       - tanpa unit_uuid:
           → seluruh Customer Type milik Company
       - dengan unit_uuid:
           → Customer Type global Company
           → Customer Type khusus Unit

     TENANT:
       - tenant_id wajib
       - company_id tidak digunakan
       - unit_uuid tidak boleh digunakan
       - hanya Customer Type milik Tenant
  ===================================================== */

  async findAll(
    companyId?: string | null,
    tenantId?: string | null,
    unitUuid?: string | null,
  ): Promise<CustomerType[]> {
    this.validateOwnership(
      companyId,
      tenantId,
      unitUuid,
    );

    /* ===================================================
       TENANT
    =================================================== */

    if (tenantId) {
      return this.repo.find({
        where: {
          tenant_id: tenantId,
        },
        order: {
          name: "ASC",
        },
      });
    }

    /* ===================================================
       COMPANY
    =================================================== */

    if (!unitUuid) {
      return this.repo.find({
        where: {
          company_id: companyId!,
        },
        order: {
          name: "ASC",
        },
      });
    }

    /* ===================================================
       COMPANY + UNIT

       Unit menggunakan:
       - Customer Type global Company
       - Customer Type khusus Unit
    =================================================== */

    return this.repo
      .createQueryBuilder("customerType")
      .where(
        "customerType.company_id = :companyId",
        {
          companyId,
        },
      )
      .andWhere(
        `(
          customerType.unit_uuid IS NULL
          OR customerType.unit_uuid = :unitUuid
        )`,
        {
          unitUuid,
        },
      )
      .orderBy(
        "customerType.name",
        "ASC",
      )
      .getMany();
  }

  /* =====================================================
     FIND ONE

     Ownership harus sesuai:
     - Company → company_id
     - Tenant  → tenant_id
  ===================================================== */

  async findOne(
    id: string,
    companyId?: string | null,
    tenantId?: string | null,
  ): Promise<CustomerType> {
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

    const query =
      this.repo
        .createQueryBuilder("customerType")
        .where(
          "customerType.id = :id",
          {
            id,
          },
        );

    if (companyId) {
      query.andWhere(
        "customerType.company_id = :companyId",
        {
          companyId,
        },
      );
    }

    if (tenantId) {
      query.andWhere(
        "customerType.tenant_id = :tenantId",
        {
          tenantId,
        },
      );
    }

    const customerType =
      await query.getOne();

    if (!customerType) {
      throw new NotFoundException(
        "Customer Type tidak ditemukan.",
      );
    }

    return customerType;
  }

  /* =====================================================
     CREATE

     COMPANY:
       company_id = UUID
       tenant_id  = null

       unit_uuid = null
         → global Company

       unit_uuid = UUID
         → khusus Unit

     TENANT:
       tenant_id  = UUID
       company_id = null
       unit_uuid  = null
  ===================================================== */

  async create(
    dto: CreateCustomerTypeDto,
  ): Promise<CustomerType> {
    this.validateOwnership(
      dto.company_id,
      dto.tenant_id,
      dto.unit_uuid,
    );

    const companyId =
      dto.company_id ?? null;

    const tenantId =
      dto.tenant_id ?? null;

    const unitUuid =
      dto.unit_uuid ?? null;

    /* ===================================================
       VALIDASI DUPLIKAT NAME
    =================================================== */

    const duplicateName =
      await this.checkDuplicateName(
        companyId,
        tenantId,
        unitUuid,
        dto.name,
      );

    if (duplicateName) {
      throw new BadRequestException(
        unitUuid
          ? "Customer Type dengan nama tersebut sudah ada untuk unit ini."
          : tenantId
            ? "Customer Type dengan nama tersebut sudah ada untuk tenant ini."
            : "Customer Type global dengan nama tersebut sudah ada.",
      );
    }

    /* ===================================================
       VALIDASI DUPLIKAT CODE
    =================================================== */

    if (dto.code?.trim()) {
      const duplicateCode =
        await this.checkDuplicateCode(
          companyId,
          tenantId,
          unitUuid,
          dto.code,
        );

      if (duplicateCode) {
        throw new BadRequestException(
          unitUuid
            ? "Customer Type dengan code tersebut sudah ada untuk unit ini."
            : tenantId
              ? "Customer Type dengan code tersebut sudah ada untuk tenant ini."
              : "Customer Type global dengan code tersebut sudah ada.",
        );
      }
    }

    /* ===================================================
       CREATE
    =================================================== */

    const data =
      this.repo.create({
        ...dto,
        company_id: companyId,
        tenant_id: tenantId,
        unit_uuid: unitUuid,
      });

    return this.repo.save(data);
  }

  /* =====================================================
     UPDATE

     Ownership Customer Type tidak boleh berpindah
     antara Company dan Tenant.

     Company:
       update berdasarkan
       id + company_id

     Tenant:
       update berdasarkan
       id + tenant_id
  ===================================================== */

  async update(
    dto: UpdateCustomerTypeDto,
  ): Promise<CustomerType> {
    if (!dto.id) {
      throw new BadRequestException(
        "id Customer Type wajib diisi.",
      );
    }

    this.validateOwnership(
      dto.company_id,
      dto.tenant_id,
      dto.unit_uuid,
    );

    /* ===================================================
       CARI DATA EXISTING
    =================================================== */

    const query =
      this.repo
        .createQueryBuilder("customerType")
        .where(
          "customerType.id = :id",
          {
            id: dto.id,
          },
        );

    if (dto.company_id) {
      query.andWhere(
        "customerType.company_id = :companyId",
        {
          companyId: dto.company_id,
        },
      );
    }

    if (dto.tenant_id) {
      query.andWhere(
        "customerType.tenant_id = :tenantId",
        {
          tenantId: dto.tenant_id,
        },
      );
    }

    const existing =
      await query.getOne();

    if (!existing) {
      throw new NotFoundException(
        "Customer Type tidak ditemukan.",
      );
    }

    /* ===================================================
       OWNERSHIP TIDAK BOLEH BERUBAH

       Company tetap Company.
       Tenant tetap Tenant.
    =================================================== */

    const ownerCompanyId =
      existing.company_id ?? null;

    const ownerTenantId =
      existing.tenant_id ?? null;

    if (
      dto.company_id !== undefined &&
      dto.company_id !== ownerCompanyId
    ) {
      throw new BadRequestException(
        "company_id Customer Type tidak boleh diubah.",
      );
    }

    if (
      dto.tenant_id !== undefined &&
      dto.tenant_id !== ownerTenantId
    ) {
      throw new BadRequestException(
        "tenant_id Customer Type tidak boleh diubah.",
      );
    }

    /* ===================================================
       TENANT TIDAK BOLEH MEMILIKI UNIT
    =================================================== */

    if (
      ownerTenantId &&
      dto.unit_uuid !== undefined &&
      dto.unit_uuid !== null
    ) {
      throw new BadRequestException(
        "Customer Type milik tenant tidak boleh menggunakan unit_uuid.",
      );
    }

    /* ===================================================
       NILAI FINAL
    =================================================== */

    const nextUnitUuid: string | null =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid ?? null
        : existing.unit_uuid ?? null;

    const nextName =
      dto.name !== undefined
        ? dto.name
        : existing.name;

    const nextCode =
      dto.code !== undefined
        ? dto.code
        : existing.code;

    /* ===================================================
       VALIDASI DUPLIKAT NAME
    =================================================== */

    const duplicateName =
      await this.checkDuplicateName(
        ownerCompanyId,
        ownerTenantId,
        nextUnitUuid,
        nextName,
        dto.id,
      );

    if (duplicateName) {
      throw new BadRequestException(
        nextUnitUuid
          ? "Customer Type dengan nama tersebut sudah ada untuk unit ini."
          : ownerTenantId
            ? "Customer Type dengan nama tersebut sudah ada untuk tenant ini."
            : "Customer Type global dengan nama tersebut sudah ada.",
      );
    }

    /* ===================================================
       VALIDASI DUPLIKAT CODE
    =================================================== */

    if (nextCode?.trim()) {
      const duplicateCode =
        await this.checkDuplicateCode(
          ownerCompanyId,
          ownerTenantId,
          nextUnitUuid,
          nextCode,
          dto.id,
        );

      if (duplicateCode) {
        throw new BadRequestException(
          nextUnitUuid
            ? "Customer Type dengan code tersebut sudah ada untuk unit ini."
            : ownerTenantId
              ? "Customer Type dengan code tersebut sudah ada untuk tenant ini."
              : "Customer Type global dengan code tersebut sudah ada.",
        );
      }
    }

    /* ===================================================
       UPDATE
    =================================================== */

    const updateData: Partial<CustomerType> = {
      name:
        dto.name !== undefined
          ? dto.name
          : existing.name,

      code:
        dto.code !== undefined
          ? dto.code
          : existing.code,

      description:
        dto.description !== undefined
          ? dto.description
          : existing.description,

      default_discount:
        dto.default_discount !== undefined
          ? dto.default_discount
          : existing.default_discount,

      credit_limit:
        dto.credit_limit !== undefined
          ? dto.credit_limit
          : existing.credit_limit,

      payment_term:
        dto.payment_term !== undefined
          ? dto.payment_term
          : existing.payment_term,

      is_active:
        dto.is_active !== undefined
          ? dto.is_active
          : existing.is_active,

      unit_uuid:
        nextUnitUuid,
    };

    await this.repo.update(
      {
        id: dto.id,
      },
      updateData,
    );

    const updated =
      await this.repo.findOne({
        where: {
          id: dto.id,
        },
      });

    if (!updated) {
      throw new NotFoundException(
        "Customer Type tidak ditemukan setelah update.",
      );
    }

    return updated;
  }

  /* =====================================================
     REMOVE

     Company:
       id + company_id

     Tenant:
       id + tenant_id
  ===================================================== */

  async remove(
    id: string,
    companyId?: string | null,
    tenantId?: string | null,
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

    const query =
      this.repo
        .createQueryBuilder("customerType")
        .where(
          "customerType.id = :id",
          {
            id,
          },
        );

    if (companyId) {
      query.andWhere(
        "customerType.company_id = :companyId",
        {
          companyId,
        },
      );
    }

    if (tenantId) {
      query.andWhere(
        "customerType.tenant_id = :tenantId",
        {
          tenantId,
        },
      );
    }

    const existing =
      await query.getOne();

    if (!existing) {
      throw new NotFoundException(
        "Customer Type tidak ditemukan.",
      );
    }

    await this.repo.delete({
      id,
    });

    return {
      success: true,
      message:
        "Customer Type berhasil dihapus.",
    };
  }

  /* =====================================================
     VALIDATE OWNERSHIP

     Wajib tepat salah satu:
       company_id
       tenant_id

     Unit hanya boleh digunakan Company.
  ===================================================== */

  private validateOwnership(
    companyId?: string | null,
    tenantId?: string | null,
    unitUuid?: string | null,
  ): void {
    const hasCompany =
      !!companyId;

    const hasTenant =
      !!tenantId;

    /* ===================================================
       OWNER WAJIB TEPAT SATU
    =================================================== */

    if (
      (hasCompany && hasTenant) ||
      (!hasCompany && !hasTenant)
    ) {
      throw new BadRequestException(
        "company_id atau tenant_id wajib diisi, tetapi tidak boleh keduanya.",
      );
    }

    /* ===================================================
       TENANT TIDAK MEMILIKI UNIT
    =================================================== */

    if (
      hasTenant &&
      unitUuid
    ) {
      throw new BadRequestException(
        "Tenant tidak memiliki unit. unit_uuid tidak boleh diisi.",
      );
    }
  }

  /* =====================================================
     CHECK DUPLICATE NAME

     Scope:

     Company Global:
       company_id + unit_uuid IS NULL

     Company Unit:
       company_id + unit_uuid

     Tenant:
       tenant_id
  ===================================================== */

  private async checkDuplicateName(
    companyId: string | null,
    tenantId: string | null,
    unitUuid: string | null,
    name: string,
    excludeId?: string,
  ): Promise<boolean> {
    const query =
      this.repo
        .createQueryBuilder(
          "customerType",
        )
        .andWhere(
          "LOWER(TRIM(customerType.name)) = LOWER(TRIM(:name))",
          {
            name,
          },
        );

    if (companyId) {
      query.andWhere(
        "customerType.company_id = :companyId",
        {
          companyId,
        },
      );

      if (unitUuid === null) {
        query.andWhere(
          "customerType.unit_uuid IS NULL",
        );
      } else {
        query.andWhere(
          "customerType.unit_uuid = :unitUuid",
          {
            unitUuid,
          },
        );
      }
    }

    if (tenantId) {
      query.andWhere(
        "customerType.tenant_id = :tenantId",
        {
          tenantId,
        },
      );

      query.andWhere(
        "customerType.unit_uuid IS NULL",
      );
    }

    if (excludeId) {
      query.andWhere(
        "customerType.id != :excludeId",
        {
          excludeId,
        },
      );
    }

    const count =
      await query.getCount();

    return count > 0;
  }

  /* =====================================================
     CHECK DUPLICATE CODE

     Scope sama seperti Name.
  ===================================================== */

  private async checkDuplicateCode(
    companyId: string | null,
    tenantId: string | null,
    unitUuid: string | null,
    code: string,
    excludeId?: string,
  ): Promise<boolean> {
    const query =
      this.repo
        .createQueryBuilder(
          "customerType",
        )
        .andWhere(
          "LOWER(TRIM(customerType.code)) = LOWER(TRIM(:code))",
          {
            code,
          },
        );

    if (companyId) {
      query.andWhere(
        "customerType.company_id = :companyId",
        {
          companyId,
        },
      );

      if (unitUuid === null) {
        query.andWhere(
          "customerType.unit_uuid IS NULL",
        );
      } else {
        query.andWhere(
          "customerType.unit_uuid = :unitUuid",
          {
            unitUuid,
          },
        );
      }
    }

    if (tenantId) {
      query.andWhere(
        "customerType.tenant_id = :tenantId",
        {
          tenantId,
        },
      );

      query.andWhere(
        "customerType.unit_uuid IS NULL",
      );
    }

    if (excludeId) {
      query.andWhere(
        "customerType.id != :excludeId",
        {
          excludeId,
        },
      );
    }

    const count =
      await query.getCount();

    return count > 0;
  }
}