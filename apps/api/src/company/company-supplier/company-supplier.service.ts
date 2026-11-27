//=================================================================
// apps\api\src\company\company-supplier\company-supplier.service.ts
//=================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  IsNull,
  Repository,
} from "typeorm";

import {
  SupplierEntity,
} from "./entities/supplier.entity";

import {
  CreateSupplierDto,
} from "./dto/create-supplier.dto";

import {
  UpdateSupplierDto,
} from "./dto/update-supplier.dto";

@Injectable()
export class CompanySupplierService {

  constructor(
    @InjectRepository(SupplierEntity)
    private readonly repo: Repository<SupplierEntity>,
  ) {}

  /* =========================================================
     SCOPE VALIDATION
  ========================================================= */

  private validateScope(
    companyId?: string | null,
    tenantId?: string | null,
  ) {
    const hasCompany =
      Boolean(companyId);

    const hasTenant =
      Boolean(tenantId);

    if (
      (hasCompany && hasTenant) ||
      (!hasCompany && !hasTenant)
    ) {
      throw new BadRequestException(
        "Supplier harus memiliki tepat satu scope: company_id atau tenant_id",
      );
    }
  }

  /* =========================================================
     FIND ALL BY COMPANY
  ========================================================= */

  async findAll(
    companyId: string,
  ) {
    return this.repo.find({
      where: {
        company_id: companyId,
        tenant_id: IsNull(),
      },
      order: {
        name: "ASC",
      },
    });
  }

  /* =========================================================
     FIND ALL BY TENANT
  ========================================================= */

  async findAllByTenant(
    tenantId: string,
  ) {
    return this.repo.find({
      where: {
        tenant_id: tenantId,
        company_id: IsNull(),
      },
      order: {
        name: "ASC",
      },
    });
  }

  /* =========================================================
     FIND ONE BY COMPANY
  ========================================================= */

  async findOne(
    companyId: string,
    supplierUuid: string,
  ) {
    const supplier =
      await this.repo.findOne({
        where: {
          supplier_uuid:
            supplierUuid,

          company_id:
            companyId,

          tenant_id:
            IsNull(),
        },
      });

    if (!supplier) {
      throw new NotFoundException(
        "Supplier tidak ditemukan",
      );
    }

    return supplier;
  }

  /* =========================================================
     FIND ONE BY TENANT
  ========================================================= */

  async findOneByTenant(
    tenantId: string,
    supplierUuid: string,
  ) {
    const supplier =
      await this.repo.findOne({
        where: {
          supplier_uuid:
            supplierUuid,

          tenant_id:
            tenantId,

          company_id:
            IsNull(),
        },
      });

    if (!supplier) {
      throw new NotFoundException(
        "Supplier tidak ditemukan",
      );
    }

    return supplier;
  }

  /* =========================================================
     CREATE BY COMPANY
  ========================================================= */

  async create(
    companyId: string,
    dto: CreateSupplierDto,
  ) {
    this.validateScope(
      companyId,
      null,
    );

    const supplier =
      this.repo.create({
        company_id:
          companyId,

        tenant_id:
          null,

        name:
          dto.name,

        legal_name:
          dto.legal_name,

        npwp:
          dto.npwp,

        nib:
          dto.nib,

        phone:
          dto.phone,

        email:
          dto.email,

        address:
          dto.address,

        pic_name:
          dto.pic_name,

        pic_phone:
          dto.pic_phone,

        bank_name:
          dto.bank_name,

        bank_account:
          dto.bank_account,

        bank_account_name:
          dto.bank_account_name,

        document_urls:
          dto.document_urls ?? [],

        is_active:
          dto.is_active ?? true,

        notes:
          dto.notes,
      });

    return this.repo.save(
      supplier,
    );
  }

  /* =========================================================
     CREATE BY TENANT
  ========================================================= */

  async createByTenant(
    tenantId: string,
    dto: CreateSupplierDto,
  ) {
    this.validateScope(
      null,
      tenantId,
    );

    const supplier =
      this.repo.create({
        company_id:
          null,

        tenant_id:
          tenantId,

        name:
          dto.name,

        legal_name:
          dto.legal_name,

        npwp:
          dto.npwp,

        nib:
          dto.nib,

        phone:
          dto.phone,

        email:
          dto.email,

        address:
          dto.address,

        pic_name:
          dto.pic_name,

        pic_phone:
          dto.pic_phone,

        bank_name:
          dto.bank_name,

        bank_account:
          dto.bank_account,

        bank_account_name:
          dto.bank_account_name,

        document_urls:
          dto.document_urls ?? [],

        is_active:
          dto.is_active ?? true,

        notes:
          dto.notes,
      });

    return this.repo.save(
      supplier,
    );
  }

  /* =========================================================
     UPDATE BY COMPANY
  ========================================================= */

  async update(
    companyId: string,
    dto: UpdateSupplierDto,
  ) {
    const supplier =
      await this.repo.findOne({
        where: {
          supplier_uuid:
            dto.supplier_uuid,

          company_id:
            companyId,

          tenant_id:
            IsNull(),
        },
      });

    if (!supplier) {
      throw new NotFoundException(
        "Supplier tidak ditemukan",
      );
    }

    this.applyUpdate(
      supplier,
      dto,
    );

    return this.repo.save(
      supplier,
    );
  }

  /* =========================================================
     UPDATE BY TENANT
  ========================================================= */

  async updateByTenant(
    tenantId: string,
    dto: UpdateSupplierDto,
  ) {
    const supplier =
      await this.repo.findOne({
        where: {
          supplier_uuid:
            dto.supplier_uuid,

          tenant_id:
            tenantId,

          company_id:
            IsNull(),
        },
      });

    if (!supplier) {
      throw new NotFoundException(
        "Supplier tidak ditemukan",
      );
    }

    this.applyUpdate(
      supplier,
      dto,
    );

    return this.repo.save(
      supplier,
    );
  }

  /* =========================================================
     APPLY UPDATE
  ========================================================= */

  private applyUpdate(
    supplier: SupplierEntity,
    dto: UpdateSupplierDto,
  ) {
    if (
      dto.name !== undefined
    ) {
      supplier.name =
        dto.name;
    }

    if (
      dto.legal_name !== undefined
    ) {
      supplier.legal_name =
        dto.legal_name;
    }

    if (
      dto.npwp !== undefined
    ) {
      supplier.npwp =
        dto.npwp;
    }

    if (
      dto.nib !== undefined
    ) {
      supplier.nib =
        dto.nib;
    }

    if (
      dto.phone !== undefined
    ) {
      supplier.phone =
        dto.phone;
    }

    if (
      dto.email !== undefined
    ) {
      supplier.email =
        dto.email;
    }

    if (
      dto.address !== undefined
    ) {
      supplier.address =
        dto.address;
    }

    if (
      dto.pic_name !== undefined
    ) {
      supplier.pic_name =
        dto.pic_name;
    }

    if (
      dto.pic_phone !== undefined
    ) {
      supplier.pic_phone =
        dto.pic_phone;
    }

    if (
      dto.bank_name !== undefined
    ) {
      supplier.bank_name =
        dto.bank_name;
    }

    if (
      dto.bank_account !== undefined
    ) {
      supplier.bank_account =
        dto.bank_account;
    }

    if (
      dto.bank_account_name !==
      undefined
    ) {
      supplier.bank_account_name =
        dto.bank_account_name;
    }

    if (
      dto.document_urls !==
      undefined
    ) {
      supplier.document_urls =
        dto.document_urls;
    }

    if (
      dto.is_active !== undefined
    ) {
      supplier.is_active =
        dto.is_active;
    }

    if (
      dto.notes !== undefined
    ) {
      supplier.notes =
        dto.notes;
    }
  }

  /* =========================================================
     REMOVE BY COMPANY
  ========================================================= */

  async remove(
    companyId: string,
    supplierUuid: string,
  ) {
    const supplier =
      await this.repo.findOne({
        where: {
          supplier_uuid:
            supplierUuid,

          company_id:
            companyId,

          tenant_id:
            IsNull(),
        },
      });

    if (!supplier) {
      throw new NotFoundException(
        "Supplier tidak ditemukan",
      );
    }

    await this.repo.remove(
      supplier,
    );

    return {
      success: true,

      message:
        "Supplier berhasil dihapus",

      supplier_uuid:
        supplierUuid,
    };
  }

  /* =========================================================
     REMOVE BY TENANT
  ========================================================= */

  async removeByTenant(
    tenantId: string,
    supplierUuid: string,
  ) {
    const supplier =
      await this.repo.findOne({
        where: {
          supplier_uuid:
            supplierUuid,

          tenant_id:
            tenantId,

          company_id:
            IsNull(),
        },
      });

    if (!supplier) {
      throw new NotFoundException(
        "Supplier tidak ditemukan",
      );
    }

    await this.repo.remove(
      supplier,
    );

    return {
      success: true,

      message:
        "Supplier berhasil dihapus",

      supplier_uuid:
        supplierUuid,
    };
  }
}