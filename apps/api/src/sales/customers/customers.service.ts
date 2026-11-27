//===========================================================
// apps/api/src/sales/customers/customers.service.ts
//===========================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
  Brackets,
} from "typeorm";

import { Customer } from "./entities/customer.entity";
import { CustomerType } from "../customer-types/entities/customer-type.entity";

import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";


@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly repo: Repository<Customer>,

    @InjectRepository(CustomerType)
    private readonly customerTypeRepo: Repository<CustomerType>,
  ) {}


  /* =====================================================
     SEARCH CONDITION
  ===================================================== */

  private applySearch(
    qb: ReturnType<
      Repository<Customer>["createQueryBuilder"]
    >,
    search?: string,
  ) {
    if (!search?.trim()) {
      return;
    }

    const keyword =
      `%${search.trim().toLowerCase()}%`;

    qb.andWhere(
      new Brackets((subQb) => {
        subQb
          .where(
            "LOWER(c.name) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.legal_name) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.phone) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.email) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.code) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.pic_name) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.customer_category) LIKE :keyword",
          )
          .orWhere(
            "LOWER(c.customer_group) LIKE :keyword",
          );
      }),
    );

    qb.setParameter(
      "keyword",
      keyword,
    );
  }


  /* =====================================================
     VALIDATE READ SCOPE

     TENANT:
       tenant_id

     COMPANY:
       company_id
       -> seluruh customer dari seluruh unit company

     UNIT:
       company_id + unit_uuid
       -> customer pada unit tersebut
  ===================================================== */

  private validateReadScope(
    tenantId?: string | null,
    companyId?: string | null,
    unitUuid?: string | null,
  ) {
    const normalizedTenantId =
      tenantId?.trim() || null;

    const normalizedCompanyId =
      companyId?.trim() || null;

    const normalizedUnitUuid =
      unitUuid?.trim() || null;


    /* =================================================
       TENANT
    ================================================= */

    if (normalizedTenantId) {
      if (
        normalizedCompanyId ||
        normalizedUnitUuid
      ) {
        throw new BadRequestException(
          "Customer Tenant tidak boleh memiliki company_id atau unit_uuid.",
        );
      }

      return {
        tenantId:
          normalizedTenantId,

        companyId:
          null,

        unitUuid:
          null,

        isTenant:
          true,

        isCompany:
          false,

        isCompanyUnit:
          false,
      };
    }


    /* =================================================
       COMPANY / UNIT
    ================================================= */

    if (normalizedCompanyId) {

      /* -----------------------------------------------
         COMPANY-WIDE

         company_id saja berarti:
         seluruh customer dari semua unit
      ------------------------------------------------ */

      if (!normalizedUnitUuid) {
        return {
          tenantId:
            null,

          companyId:
            normalizedCompanyId,

          unitUuid:
            null,

          isTenant:
            false,

          isCompany:
            true,

          isCompanyUnit:
            false,
        };
      }


      /* -----------------------------------------------
         UNIT

         company_id + unit_uuid
      ------------------------------------------------ */

      return {
        tenantId:
          null,

        companyId:
          normalizedCompanyId,

        unitUuid:
          normalizedUnitUuid,

        isTenant:
          false,

        isCompany:
          false,

        isCompanyUnit:
          true,
      };
    }


    throw new BadRequestException(
      "Scope customer tidak valid.",
    );
  }


  /* =====================================================
     VALIDATE WRITE SCOPE

     TENANT:
       tenant_id

     COMPANY / UNIT CUSTOMER:
       company_id + unit_uuid

     COMPANY tidak boleh membuat customer
     hanya dengan company_id.
  ===================================================== */

  private validateWriteScope(
    tenantId?: string | null,
    companyId?: string | null,
    unitUuid?: string | null,
  ) {
    const scope =
      this.validateReadScope(
        tenantId,
        companyId,
        unitUuid,
      );


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      return scope;
    }


    /* =================================================
       COMPANY / UNIT
    ================================================= */

    if (
      !scope.companyId ||
      !scope.unitUuid
    ) {
      throw new BadRequestException(
        "unit_uuid wajib untuk customer Company.",
      );
    }

    return scope;
  }


  /* =====================================================
     VALIDATE CUSTOMER TYPE OWNERSHIP

     TENANT:
       customer_type.tenant_id = customer.tenant_id
       company_id NULL
       unit_uuid NULL

     COMPANY + UNIT:
       customer_type.company_id = customer.company_id
       tenant_id NULL
       unit_uuid NULL
         OR
       unit_uuid = customer.unit_uuid
  ===================================================== */

  private async validateCustomerType(
    customerTypeId: string | null | undefined,
    scope: {
      tenantId: string | null;
      companyId: string | null;
      unitUuid: string | null;
      isTenant: boolean;
      isCompanyUnit: boolean;
      isCompany?: boolean;
    },
  ) {
    if (!customerTypeId) {
      return null;
    }

    const customerType =
      await this.customerTypeRepo.findOne({
        where: {
          id: customerTypeId,
        },
      });

    if (!customerType) {
      throw new BadRequestException(
        "Customer Type tidak ditemukan.",
      );
    }


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      if (
        customerType.tenant_id !==
          scope.tenantId ||
        customerType.company_id !==
          null ||
        customerType.unit_uuid !==
          null
      ) {
        throw new BadRequestException(
          "Customer Type tidak sesuai dengan tenant customer.",
        );
      }

      return customerType;
    }


    /* =================================================
       COMPANY + UNIT
    ================================================= */

    if (scope.isCompanyUnit) {
      const sameCompany =
        customerType.company_id ===
        scope.companyId;

      const validUnit =
        customerType.unit_uuid ===
          null ||
        customerType.unit_uuid ===
          scope.unitUuid;

      const isCompanyOwned =
        customerType.tenant_id ===
        null;

      if (
        !sameCompany ||
        !validUnit ||
        !isCompanyOwned
      ) {
        throw new BadRequestException(
          "Customer Type tidak sesuai dengan company atau unit customer.",
        );
      }

      return customerType;
    }


    throw new BadRequestException(
      "Scope customer tidak valid.",
    );
  }


  /* =====================================================
     GET CUSTOMERS
  ===================================================== */

  async findAll(params: {
    tenant_id?: string;
    company_id?: string;
    unit_uuid?: string;
    search?: string;
    limit?: number;
  }) {
    const scope =
      this.validateReadScope(
        params.tenant_id,
        params.company_id,
        params.unit_uuid,
      );

    const safeLimit =
      Math.min(
        Math.max(
          Number(
            params.limit,
          ) || 100,
          1,
        ),
        500,
      );

    const qb =
      this.repo
        .createQueryBuilder("c")
        .leftJoinAndSelect(
          "c.customer_type",
          "customer_type",
        )
        .where(
          "c.deleted_at IS NULL",
        );


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      qb.andWhere(
        "c.tenant_id = :tenant_id",
        {
          tenant_id:
            scope.tenantId,
        },
      );

      qb.andWhere(
        "c.company_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NULL",
      );
    }


    /* =================================================
       COMPANY-WIDE
       
       Company dapat melihat seluruh customer
       yang dimiliki company melalui unit-unitnya.
    ================================================= */

    if (scope.isCompany) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NOT NULL",
      );
    }


    /* =================================================
       COMPANY + UNIT
    ================================================= */

    if (scope.isCompanyUnit) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.unit_uuid = :unit_uuid",
        {
          unit_uuid:
            scope.unitUuid,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );
    }


    this.applySearch(
      qb,
      params.search,
    );

    return qb
      .orderBy(
        "c.name",
        "ASC",
      )
      .take(
        safeLimit,
      )
      .getMany();
  }


  /* =====================================================
     GET BY UNIT

     Unit boleh melihat dan membuat Customer.
  ===================================================== */

  async findByUnit(
    companyId: string,
    unitUuid: string,
    search?: string,
  ) {
    const scope =
      this.validateReadScope(
        null,
        companyId,
        unitUuid,
      );

    const qb =
      this.repo
        .createQueryBuilder("c")
        .leftJoinAndSelect(
          "c.customer_type",
          "customer_type",
        )
        .where(
          "c.company_id = :company_id",
          {
            company_id:
              scope.companyId,
          },
        )
        .andWhere(
          "c.unit_uuid = :unit_uuid",
          {
            unit_uuid:
              scope.unitUuid,
          },
        )
        .andWhere(
          "c.tenant_id IS NULL",
        )
        .andWhere(
          "c.deleted_at IS NULL",
        );

    this.applySearch(
      qb,
      search,
    );

    return qb
      .orderBy(
        "c.name",
        "ASC",
      )
      .take(100)
      .getMany();
  }


  /* =====================================================
     GET DETAIL
  ===================================================== */

  async findOne(
    id: string,
    scopeParams: {
      tenant_id?: string;
      company_id?: string;
      unit_uuid?: string;
    },
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi",
      );
    }

    const scope =
      this.validateReadScope(
        scopeParams.tenant_id,
        scopeParams.company_id,
        scopeParams.unit_uuid,
      );

    const qb =
      this.repo
        .createQueryBuilder("c")
        .leftJoinAndSelect(
          "c.customer_type",
          "customer_type",
        )
        .where(
          "c.id = :id",
          {
            id: id.trim(),
          },
        )
        .andWhere(
          "c.deleted_at IS NULL",
        );


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      qb.andWhere(
        "c.tenant_id = :tenant_id",
        {
          tenant_id:
            scope.tenantId,
        },
      );

      qb.andWhere(
        "c.company_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NULL",
      );
    }


    /* =================================================
       COMPANY-WIDE
    ================================================= */

    if (scope.isCompany) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NOT NULL",
      );
    }


    /* =================================================
       COMPANY + UNIT
    ================================================= */

    if (scope.isCompanyUnit) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.unit_uuid = :unit_uuid",
        {
          unit_uuid:
            scope.unitUuid,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );
    }


    const customer =
      await qb.getOne();

    if (!customer) {
      throw new NotFoundException(
        "Customer tidak ditemukan.",
      );
    }

    return customer;
  }


  /* =====================================================
     CREATE
  ===================================================== */

  async create(
    dto: CreateCustomerDto,
  ) {
    if (!dto.name?.trim()) {
      throw new BadRequestException(
        "name wajib diisi",
      );
    }

    if (!dto.phone?.trim()) {
      throw new BadRequestException(
        "phone wajib diisi",
      );
    }

    const scope =
      this.validateWriteScope(
        dto.tenant_id,
        dto.company_id,
        dto.unit_uuid,
      );

    const customerType =
      await this.validateCustomerType(
        dto.customer_type_id,
        scope,
      );

    const name =
      dto.name.trim();

    const phone =
      dto.phone.trim();


    /* =================================================
       DUPLICATE PHONE
    ================================================= */

    const duplicateQb =
      this.repo
        .createQueryBuilder("c")
        .where(
          "c.phone = :phone",
          {
            phone,
          },
        )
        .andWhere(
          "c.deleted_at IS NULL",
        );


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      duplicateQb.andWhere(
        "c.tenant_id = :tenant_id",
        {
          tenant_id:
            scope.tenantId,
        },
      );

      duplicateQb.andWhere(
        "c.company_id IS NULL",
      );

      duplicateQb.andWhere(
        "c.unit_uuid IS NULL",
      );
    }


    /* =================================================
       COMPANY + UNIT
    ================================================= */

    if (scope.isCompanyUnit) {
      duplicateQb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      duplicateQb.andWhere(
        "c.unit_uuid = :unit_uuid",
        {
          unit_uuid:
            scope.unitUuid,
        },
      );

      duplicateQb.andWhere(
        "c.tenant_id IS NULL",
      );
    }


    const duplicate =
      await duplicateQb.getOne();

    if (duplicate) {
      throw new BadRequestException(
        "Nomor HP customer sudah digunakan pada scope ini.",
      );
    }


    /* =================================================
      CUSTOMER TYPE DEFAULT
    ================================================= */

    const defaultDiscount =
      dto.default_discount ??
      customerType?.default_discount ??
      0;

    const creditLimit =
      dto.credit_limit ??
      customerType?.credit_limit ??
      0;

    const paymentTerm =
      dto.payment_term ??
      customerType?.payment_term ??
      0;

    /* =================================================
      CREATE
    ================================================= */

    const customer =
      this.repo.create({
        tenant_id:
          scope.tenantId,

        company_id:
          scope.companyId,

        unit_uuid:
          scope.unitUuid,

        user_id:
          dto.user_id ?? null,

        customer_type_id:
          dto.customer_type_id ?? null,

        anggota_id:
          dto.anggota_id ?? null,

        code:
          dto.code?.trim() || null,

        name,

        legal_name:
          dto.legal_name?.trim() || null,

        phone,

        email:
          dto.email?.trim() || null,

        address:
          dto.address?.trim() || null,

        npwp:
          dto.npwp?.trim() || null,

        nib:
          dto.nib?.trim() || null,

        customer_category:
          dto.customer_category?.trim() ||
          null,

        customer_group:
          dto.customer_group?.trim() ||
          null,

        birth_date:
          dto.birth_date ?? null,

        established_date:
          dto.established_date ?? null,

        gender:
          dto.gender?.trim() || null,

        is_company:
          dto.is_company ?? false,

        pic_name:
          dto.pic_name?.trim() || null,

        pic_phone:
          dto.pic_phone?.trim() || null,

        bank_name:
          dto.bank_name?.trim() || null,

        bank_account:
          dto.bank_account?.trim() || null,

        bank_account_name:
          dto.bank_account_name?.trim() ||
          null,

        tags:
          dto.tags ?? null,

        notes:
          dto.notes?.trim() || null,

        credit_limit:
          creditLimit,

        payment_term:
          paymentTerm,

        default_discount:
          defaultDiscount,

        total_transaction:
          dto.total_transaction ?? 0,

        loyalty_point:
          dto.loyalty_point ?? 0,

        last_transaction_date:
          dto.last_transaction_date ?? null,

        document_urls:
          dto.document_urls ?? [],

        is_active:
          dto.is_active ?? true,

        is_default:
          dto.is_default ?? false,

        source:
          dto.source?.trim() ||
          "manual",
      });

    return this.repo.save(
      customer,
    );
  }


  /* =====================================================
     UPDATE
  ===================================================== */

  async update(
    dto: UpdateCustomerDto,
  ) {
    if (!dto.id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi",
      );
    }

    const customer =
      await this.repo.findOne({
        where: {
          id: dto.id.trim(),
        },
      });

    if (
      !customer ||
      customer.deleted_at
    ) {
      throw new NotFoundException(
        "Customer tidak ditemukan",
      );
    }


    /* =================================================
       DETERMINE EXISTING SCOPE
    ================================================= */

    const existingScope =
      this.validateReadScope(
        customer.tenant_id,
        customer.company_id,
        customer.unit_uuid,
      );


    /* =================================================
       OWNERSHIP TIDAK BOLEH BERPINDAH
    ================================================= */

    if (
      dto.tenant_id !==
        undefined &&
      (dto.tenant_id?.trim() ||
        null) !==
        customer.tenant_id
    ) {
      throw new BadRequestException(
        "tenant_id customer tidak dapat diubah.",
      );
    }

    if (
      dto.company_id !==
        undefined &&
      (dto.company_id?.trim() ||
        null) !==
        customer.company_id
    ) {
      throw new BadRequestException(
        "company_id customer tidak dapat diubah.",
      );
    }

    if (
      dto.unit_uuid !==
        undefined &&
      (dto.unit_uuid?.trim() ||
        null) !==
        customer.unit_uuid
    ) {
      throw new BadRequestException(
        "unit_uuid customer tidak dapat diubah.",
      );
    }


    /* =================================================
       CUSTOMER TYPE
    ================================================= */

    let selectedCustomerType:
      CustomerType | null = null;

    if (
      dto.customer_type_id !==
      undefined
    ) {
      selectedCustomerType =
        await this.validateCustomerType(
          dto.customer_type_id ||
            null,
          existingScope,
        );
    }


    /* =================================================
       PHONE
    ================================================= */

    const nextPhone =
      dto.phone !== undefined
        ? dto.phone.trim()
        : customer.phone;

    if (!nextPhone) {
      throw new BadRequestException(
        "phone wajib diisi",
      );
    }

    if (
      nextPhone !==
      customer.phone
    ) {
      const duplicateQb =
        this.repo
          .createQueryBuilder("c")
          .where(
            "c.phone = :phone",
            {
              phone: nextPhone,
            },
          )
          .andWhere(
            "c.id != :id",
            {
              id: customer.id,
            },
          )
          .andWhere(
            "c.deleted_at IS NULL",
          );


      /* ===============================================
         TENANT
      =============================================== */

      if (
        existingScope.isTenant
      ) {
        duplicateQb.andWhere(
          "c.tenant_id = :tenant_id",
          {
            tenant_id:
              existingScope.tenantId,
          },
        );

        duplicateQb.andWhere(
          "c.company_id IS NULL",
        );

        duplicateQb.andWhere(
          "c.unit_uuid IS NULL",
        );
      }


      /* ===============================================
         COMPANY + UNIT
      =============================================== */

      if (
        existingScope.isCompanyUnit
      ) {
        duplicateQb.andWhere(
          "c.company_id = :company_id",
          {
            company_id:
              existingScope.companyId,
          },
        );

        duplicateQb.andWhere(
          "c.unit_uuid = :unit_uuid",
          {
            unit_uuid:
              existingScope.unitUuid,
          },
        );

        duplicateQb.andWhere(
          "c.tenant_id IS NULL",
        );
      }


      const duplicate =
        await duplicateQb.getOne();

      if (duplicate) {
        throw new BadRequestException(
          "Nomor HP customer sudah digunakan pada scope ini.",
        );
      }
    }


    /* =================================================
       BASIC
    ================================================= */

    if (
      dto.name !==
      undefined
    ) {
      const name =
        dto.name.trim();

      if (!name) {
        throw new BadRequestException(
          "name wajib diisi",
        );
      }

      customer.name =
        name;
    }

    customer.phone =
      nextPhone;

    if (
      dto.legal_name !==
      undefined
    ) {
      customer.legal_name =
        dto.legal_name.trim() ||
        null;
    }

    if (
      dto.email !==
      undefined
    ) {
      customer.email =
        dto.email.trim() ||
        null;
    }

    if (
      dto.address !==
      undefined
    ) {
      customer.address =
        dto.address.trim() ||
        null;
    }

    if (
      dto.code !==
      undefined
    ) {
      customer.code =
        dto.code.trim() ||
        null;
    }


    /* =================================================
       LEGALITAS
    ================================================= */

    if (
      dto.npwp !==
      undefined
    ) {
      customer.npwp =
        dto.npwp.trim() ||
        null;
    }

    if (
      dto.nib !==
      undefined
    ) {
      customer.nib =
        dto.nib.trim() ||
        null;
    }


    /* =================================================
       PROFILE
    ================================================= */

    if (
      dto.customer_category !==
      undefined
    ) {
      customer.customer_category =
        dto.customer_category.trim() ||
        null;
    }

    if (
      dto.customer_group !==
      undefined
    ) {
      customer.customer_group =
        dto.customer_group.trim() ||
        null;
    }

    if (
      dto.birth_date !==
      undefined
    ) {
      customer.birth_date =
        dto.birth_date;
    }

    if (
      dto.established_date !==
      undefined
    ) {
      customer.established_date =
        dto.established_date;
    }

    if (
      dto.gender !==
      undefined
    ) {
      customer.gender =
        dto.gender.trim() ||
        null;
    }

    if (
      dto.is_company !==
      undefined
    ) {
      customer.is_company =
        dto.is_company;
    }


    /* =================================================
       PIC
    ===================================================== */

    if (
      dto.pic_name !==
      undefined
    ) {
      customer.pic_name =
        dto.pic_name.trim() ||
        null;
    }

    if (
      dto.pic_phone !==
      undefined
    ) {
      customer.pic_phone =
        dto.pic_phone.trim() ||
        null;
    }


    /* =================================================
       BANK
    ================================================= */

    if (
      dto.bank_name !==
      undefined
    ) {
      customer.bank_name =
        dto.bank_name.trim() ||
        null;
    }

    if (
      dto.bank_account !==
      undefined
    ) {
      customer.bank_account =
        dto.bank_account.trim() ||
        null;
    }

    if (
      dto.bank_account_name !==
      undefined
    ) {
      customer.bank_account_name =
        dto.bank_account_name.trim() ||
        null;
    }


    /* =================================================
       BUSINESS
    ================================================= */

    if (
      dto.tags !==
      undefined
    ) {
      customer.tags =
        dto.tags;
    }

    if (
      dto.notes !==
      undefined
    ) {
      customer.notes =
        dto.notes.trim() ||
        null;
    }

    if (
      dto.credit_limit !==
      undefined
    ) {
      customer.credit_limit =
        dto.credit_limit;
    } else if (
      selectedCustomerType
    ) {
      customer.credit_limit =
        selectedCustomerType.credit_limit ??
        0;
    }

    if (
      dto.payment_term !==
      undefined
    ) {
      customer.payment_term =
        dto.payment_term;
    } else if (
      selectedCustomerType
    ) {
      customer.payment_term =
        selectedCustomerType.payment_term ??
        0;
    }

    if (
      dto.total_transaction !==
      undefined
    ) {
      customer.total_transaction =
        dto.total_transaction;
    }

    if (
      dto.loyalty_point !==
      undefined
    ) {
      customer.loyalty_point =
        dto.loyalty_point;
    }

    if (
      dto.last_transaction_date !==
      undefined
    ) {
      customer.last_transaction_date =
        dto.last_transaction_date;
    }


    /* =================================================
       DOCUMENT
    ================================================= */

    if (
      dto.document_urls !==
      undefined
    ) {
      customer.document_urls =
        dto.document_urls;
    }


    /* =================================================
       STATUS
    ================================================= */

    if (
      dto.is_active !==
      undefined
    ) {
      customer.is_active =
        dto.is_active;
    }

    if (
      dto.is_default !==
      undefined
    ) {
      customer.is_default =
        dto.is_default;
    }


    /* =================================================
       SOURCE
    ================================================= */

    if (
      dto.source !==
      undefined
    ) {
      customer.source =
        dto.source.trim() ||
        "manual";
    }


    /* =================================================
       RELATION
    ================================================= */

    if (
      dto.customer_type_id !==
      undefined
    ) {
      customer.customer_type_id =
        dto.customer_type_id ||
        null;
    }

    if (
      dto.anggota_id !==
      undefined
    ) {
      customer.anggota_id =
        dto.anggota_id ||
        null;
    }

    return this.repo.save(
      customer,
    );
  }


  /* =====================================================
     TOGGLE
  ===================================================== */

  async toggle(
    id: string,
    body: {
      is_active?: boolean;
    },
    scopeParams: {
      tenant_id?: string;
      company_id?: string;
      unit_uuid?: string;
    },
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi",
      );
    }

    const scope =
      this.validateReadScope(
        scopeParams.tenant_id,
        scopeParams.company_id,
        scopeParams.unit_uuid,
      );

    const qb =
      this.repo
        .createQueryBuilder("c")
        .where(
          "c.id = :id",
          {
            id: id.trim(),
          },
        )
        .andWhere(
          "c.deleted_at IS NULL",
        );


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      qb.andWhere(
        "c.tenant_id = :tenant_id",
        {
          tenant_id:
            scope.tenantId,
        },
      );

      qb.andWhere(
        "c.company_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NULL",
      );
    }


    /* =================================================
       COMPANY-WIDE
    ================================================= */

    if (scope.isCompany) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NOT NULL",
      );
    }


    /* =================================================
       COMPANY + UNIT
    ================================================= */

    if (scope.isCompanyUnit) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.unit_uuid = :unit_uuid",
        {
          unit_uuid:
            scope.unitUuid,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );
    }


    const customer =
      await qb.getOne();

    if (!customer) {
      throw new NotFoundException(
        "Customer tidak ditemukan.",
      );
    }

    customer.is_active =
      body.is_active ??
      customer.is_active ??
      true;

    return this.repo.save(
      customer,
    );
  }


  /* =====================================================
     SOFT DELETE
  ===================================================== */

  async remove(
    id: string,
    scopeParams: {
      tenant_id?: string;
      company_id?: string;
      unit_uuid?: string;
    },
  ) {
    if (!id?.trim()) {
      throw new BadRequestException(
        "id wajib diisi",
      );
    }

    const scope =
      this.validateReadScope(
        scopeParams.tenant_id,
        scopeParams.company_id,
        scopeParams.unit_uuid,
      );

    const qb =
      this.repo
        .createQueryBuilder("c")
        .where(
          "c.id = :id",
          {
            id: id.trim(),
          },
        )
        .andWhere(
          "c.deleted_at IS NULL",
        );


    /* =================================================
       TENANT
    ================================================= */

    if (scope.isTenant) {
      qb.andWhere(
        "c.tenant_id = :tenant_id",
        {
          tenant_id:
            scope.tenantId,
        },
      );

      qb.andWhere(
        "c.company_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NULL",
      );
    }


    /* =================================================
       COMPANY-WIDE
    ================================================= */

    if (scope.isCompany) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );

      qb.andWhere(
        "c.unit_uuid IS NOT NULL",
      );
    }


    /* =================================================
       COMPANY + UNIT
    ================================================= */

    if (scope.isCompanyUnit) {
      qb.andWhere(
        "c.company_id = :company_id",
        {
          company_id:
            scope.companyId,
        },
      );

      qb.andWhere(
        "c.unit_uuid = :unit_uuid",
        {
          unit_uuid:
            scope.unitUuid,
        },
      );

      qb.andWhere(
        "c.tenant_id IS NULL",
      );
    }


    const customer =
      await qb.getOne();

    if (!customer) {
      throw new NotFoundException(
        "Customer tidak ditemukan.",
      );
    }

    customer.deleted_at =
      new Date();

    customer.is_active =
      false;

    await this.repo.save(
      customer,
    );

    return {
      success: true,

      id:
        customer.id,

      deleted_at:
        customer.deleted_at,
    };
  }
}

