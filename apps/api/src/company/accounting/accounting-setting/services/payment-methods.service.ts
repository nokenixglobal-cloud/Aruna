//=======================================================================================
// apps/api/src/company/accounting/accounting-setting/services/payment-methods.service.ts
//=======================================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import {
  IsNull,
  Repository,
  DataSource,
} from "typeorm";

import { InjectRepository } from "@nestjs/typeorm";

import {
  PAYMENT_METHOD_TYPES,
} from "@/master/constants/payment-method-types";

import { PaymentMethod } from "../entities/payment-method.entity";
import { UpdatePaymentMethodDto } from "../dto/update-payment-method.dto";

@Injectable()
export class PaymentMethodsService {
  constructor(
    @InjectRepository(PaymentMethod)
    private readonly repo: Repository<PaymentMethod>,

    private readonly dataSource: DataSource,
  ) {}

  /* =====================================================
     VALIDATE SCOPE
  ===================================================== */

  private validateScope(
    companyId?: string | null,
    tenantId?: string | null,
  ) {
    const hasCompany = !!companyId;
    const hasTenant = !!tenantId;

    if (hasCompany === hasTenant) {
      throw new BadRequestException(
        "Scope payment method tidak valid",
      );
    }
  }

  /* =====================================================
     GET SYSTEM COMPANY ID
  ===================================================== */

  private async getSystemCompanyId(): Promise<string> {
    const result = await this.dataSource.query(
      `
        SELECT id
        FROM system.system_company
        LIMIT 1
      `,
    );

    const systemCompanyId = result?.[0]?.id;

    if (!systemCompanyId) {
      throw new NotFoundException(
        "System Company tidak ditemukan",
      );
    }

    return String(systemCompanyId);
  }

  /* =====================================================
     GET AVAILABLE PAYMENT METHODS - COMPANY / UNIT
  ===================================================== */

  async getAvailablePaymentMethods(
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    this.validateScope(companyId, null);

    const used = await this.repo.find({
      where: {
        company_id: companyId,
        tenant_id: IsNull(),
      },

      select: [
        "name",
      ],
    });

    const usedNames = new Set(
      used.map(
        (item) =>
          item.name
            .trim()
            .toUpperCase(),
      ),
    );

    return PAYMENT_METHOD_TYPES.filter(
      (item) =>
        !usedNames.has(
          item.label
            .trim()
            .toUpperCase(),
        ),
    );
  }

  /* =====================================================
     GET AVAILABLE PAYMENT METHODS - TENANT
  ===================================================== */

  async getAvailablePaymentMethodsByTenant(
    tenantId: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException(
        "Tenant tidak terdeteksi",
      );
    }

    this.validateScope(null, tenantId);

    const used = await this.repo.find({
      where: {
        tenant_id: tenantId,
        company_id: IsNull(),
      },

      select: [
        "name",
      ],
    });

    const usedNames = new Set(
      used.map(
        (item) =>
          item.name
            .trim()
            .toUpperCase(),
      ),
    );

    return PAYMENT_METHOD_TYPES.filter(
      (item) =>
        !usedNames.has(
          item.label
            .trim()
            .toUpperCase(),
        ),
    );
  }

  /* =====================================================
     GET AVAILABLE PAYMENT METHODS - SYSTEM
  ===================================================== */

  async getAvailablePaymentMethodsBySystem() {
    const systemCompanyId =
      await this.getSystemCompanyId();

    const used = await this.repo.find({
      where: {
        company_id: systemCompanyId,
        tenant_id: IsNull(),
      },

      select: [
        "name",
      ],
    });

    const usedNames = new Set(
      used.map(
        (item) =>
          item.name
            .trim()
            .toUpperCase(),
      ),
    );

    return PAYMENT_METHOD_TYPES.filter(
      (item) =>
        !usedNames.has(
          item.label
            .trim()
            .toUpperCase(),
        ),
    );
  }

  /* =====================================================
     GET UNIT RELATIONS
  ===================================================== */

  private async getUnitRelations(
    paymentMethodIds: string[],
    companyId: string,
  ) {
    if (paymentMethodIds.length === 0) {
      return [];
    }

    return this.dataSource.query(
      `
        SELECT
          cupm.unit_uuid,
          cupm.payment_method_id
        FROM
          companies.company_unit_payment_methods cupm

        INNER JOIN
          companies.company_units cu
          ON cu.unit_uuid = cupm.unit_uuid

        WHERE
          cupm.payment_method_id =
            ANY($1::uuid[])

          AND cu.company_id =
            $2::uuid
      `,
      [
        paymentMethodIds,
        companyId,
      ],
    );
  }

  /* =====================================================
     ADD UNIT RELATIONS
  ===================================================== */

  private async addUnitRelations(
    paymentMethodId: string,
    unitUuids: string[],
    companyId: string,
  ) {
    if (
      !unitUuids ||
      unitUuids.length === 0
    ) {
      return;
    }

    await this.dataSource.query(
      `
        INSERT INTO
          companies.company_unit_payment_methods
        (
          unit_uuid,
          payment_method_id
        )

        SELECT
          cu.unit_uuid,
          $1::uuid

        FROM
          companies.company_units cu

        WHERE
          cu.unit_uuid =
            ANY($2::uuid[])

          AND cu.company_id =
            $3::uuid

        ON CONFLICT (
          unit_uuid,
          payment_method_id
        )
        DO NOTHING
      `,
      [
        paymentMethodId,
        unitUuids,
        companyId,
      ],
    );
  }

  /* =====================================================
     GET UNIT UUIDS
  ===================================================== */

  private async getUnitUuids(
    paymentMethodId: string,
    companyId: string,
  ): Promise<string[]> {
    const relations =
      await this.dataSource.query(
        `
          SELECT
            cupm.unit_uuid

          FROM
            companies.company_unit_payment_methods cupm

          INNER JOIN
            companies.company_units cu
            ON cu.unit_uuid =
               cupm.unit_uuid

          WHERE
            cupm.payment_method_id =
              $1::uuid

            AND cu.company_id =
              $2::uuid
        `,
        [
          paymentMethodId,
          companyId,
        ],
      );

    return relations.map(
      (
        item: {
          unit_uuid: string;
        },
      ) => item.unit_uuid,
    );
  }

  /* =====================================================
     FIND ALL - COMPANY / UNIT
  ===================================================== */

  async findAll(
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    this.validateScope(companyId, null);

    const paymentMethods =
      await this.repo.find({
        where: {
          company_id: companyId,
          tenant_id: IsNull(),
        },

        order: {
          created_at: "DESC",
        },
      });

    if (paymentMethods.length === 0) {
      return [];
    }

    const paymentMethodIds =
      paymentMethods.map(
        (item) => item.id,
      );

    const relations =
      await this.getUnitRelations(
        paymentMethodIds,
        companyId,
      );

    const unitMap =
      new Map<string, string[]>();

    for (const relation of relations) {
      const current =
        unitMap.get(
          relation.payment_method_id,
        ) ?? [];

      current.push(
        relation.unit_uuid,
      );

      unitMap.set(
        relation.payment_method_id,
        current,
      );
    }

    return paymentMethods.map(
      (item) => ({
        ...item,

        unit_uuids:
          unitMap.get(item.id) ?? [],
      }),
    );
  }

  /* =====================================================
     FIND ALL - TENANT
  ===================================================== */

  async findAllByTenant(
    tenantId: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException(
        "Tenant tidak terdeteksi",
      );
    }

    this.validateScope(null, tenantId);

    return this.repo.find({
      where: {
        tenant_id: tenantId,
        company_id: IsNull(),
      },

      order: {
        created_at: "DESC",
      },
    });
  }

  /* =====================================================
     FIND ALL - SYSTEM
  ===================================================== */

  async findAllBySystem() {
    const systemCompanyId =
      await this.getSystemCompanyId();

    return this.repo.find({
      where: {
        company_id: systemCompanyId,
        tenant_id: IsNull(),
      },

      order: {
        created_at: "DESC",
      },
    });
  }

  /* =====================================================
     FIND ALL PUBLIC
  ===================================================== */

  async findAllPublic() {
    const systemCompanyId = await this.getSystemCompanyId();

    return this.repo.find({
      where: {
        company_id: systemCompanyId,
        tenant_id: IsNull(),
        is_active: true,
        is_public: true,
      },

      order: {
        created_at: "DESC",
      },
    });
  }

  /* =====================================================
     FIND ONE - COMPANY / UNIT
  ===================================================== */

  async findById(
    id: string,
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    const data =
      await this.repo.findOne({
        where: {
          id,
          company_id: companyId,
          tenant_id: IsNull(),
        },
      });

    if (!data) {
      throw new NotFoundException(
        "Metode pembayaran tidak ditemukan",
      );
    }

    return {
      ...data,

      unit_uuids:
        await this.getUnitUuids(
          id,
          companyId,
        ),
    };
  }

  /* =====================================================
     FIND ONE - TENANT
  ===================================================== */

  async findOneByTenant(
    id: string,
    tenantId: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException(
        "Tenant tidak terdeteksi",
      );
    }

    const data =
      await this.repo.findOne({
        where: {
          id,
          tenant_id: tenantId,
          company_id: IsNull(),
        },
      });

    if (!data) {
      throw new NotFoundException(
        "Metode pembayaran tidak ditemukan",
      );
    }

    return data;
  }

  /* =====================================================
     FIND ONE - SYSTEM
  ===================================================== */

  async findOneBySystem(
    id: string,
  ) {
    const systemCompanyId =
      await this.getSystemCompanyId();

    const data =
      await this.repo.findOne({
        where: {
          id,
          company_id: systemCompanyId,
          tenant_id: IsNull(),
        },
      });

    if (!data) {
      throw new NotFoundException(
        "Metode pembayaran tidak ditemukan",
      );
    }

    return data;
  }

  /* =====================================================
     CREATE - COMPANY / UNIT
  ===================================================== */

  async create(
    payload: {
      name: string;
      type: string;
      icon?: string | null;
      description?: string | null;
      isPublic?: boolean;
      unit_uuids?: string[];
      companyId: string;
    },
  ) {
    if (!payload.name?.trim()) {
      throw new BadRequestException(
        "Nama metode pembayaran wajib diisi",
      );
    }

    if (!payload.type?.trim()) {
      throw new BadRequestException(
        "Tipe metode pembayaran wajib diisi",
      );
    }

    if (!payload.companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    this.validateScope(
      payload.companyId,
      null,
    );

    const code =
      payload.name
        .trim()
        .toUpperCase()
        .replace(
          /[^A-Z0-9]+/g,
          "_",
        )
        .replace(
          /^_|_$/g,
          "",
        );

    const existing =
      await this.repo.findOne({
        where: {
          company_id:
            payload.companyId,
          code,
        },
      });

    if (existing) {
      throw new BadRequestException(
        "Kode metode pembayaran sudah digunakan",
      );
    }

    const entity =
      this.repo.create({
        name:
          payload.name.trim(),

        type:
          payload.type,

        icon:
          payload.icon ??
          undefined,

        description:
          payload.description ??
          undefined,

        company_id:
          payload.companyId,

        tenant_id:
          null,

        is_active:
          true,

        is_public:
          payload.isPublic ??
          false,

        code,
      });

    const saved =
      await this.repo.save(entity);

    await this.addUnitRelations(
      saved.id,
      payload.unit_uuids ?? [],
      payload.companyId,
    );

    return {
      ...saved,

      unit_uuids:
        payload.unit_uuids ?? [],
    };
  }

  /* =====================================================
     CREATE - TENANT
  ===================================================== */

  async createByTenant(
    payload: {
      name: string;
      type: string;
      icon?: string | null;
      description?: string | null;
      isPublic?: boolean;
      tenantId: string;
    },
  ) {
    if (!payload.name?.trim()) {
      throw new BadRequestException(
        "Nama metode pembayaran wajib diisi",
      );
    }

    if (!payload.type?.trim()) {
      throw new BadRequestException(
        "Tipe metode pembayaran wajib diisi",
      );
    }

    if (!payload.tenantId) {
      throw new BadRequestException(
        "Tenant tidak terdeteksi",
      );
    }

    this.validateScope(
      null,
      payload.tenantId,
    );

    const code =
      payload.name
        .trim()
        .toUpperCase()
        .replace(
          /[^A-Z0-9]+/g,
          "_",
        )
        .replace(
          /^_|_$/g,
          "",
        );

    const existing =
      await this.repo.findOne({
        where: {
          tenant_id:
            payload.tenantId,
          code,
        },
      });

    if (existing) {
      throw new BadRequestException(
        "Kode metode pembayaran sudah digunakan",
      );
    }

    const entity =
      this.repo.create({
        name:
          payload.name.trim(),

        type:
          payload.type,

        icon:
          payload.icon ??
          undefined,

        description:
          payload.description ??
          undefined,

        company_id:
          null,

        tenant_id:
          payload.tenantId,

        is_active:
          true,

        is_public:
          payload.isPublic ??
          false,

        code,
      });

    const saved =
      await this.repo.save(entity);

    return saved;
  }

  /* =====================================================
     CREATE - SYSTEM
  ===================================================== */

  async createBySystem(
    payload: {
      name: string;
      type: string;
      icon?: string | null;
      description?: string | null;
      isPublic?: boolean;
    },
  ) {
    if (!payload.name?.trim()) {
      throw new BadRequestException(
        "Nama metode pembayaran wajib diisi",
      );
    }

    if (!payload.type?.trim()) {
      throw new BadRequestException(
        "Tipe metode pembayaran wajib diisi",
      );
    }

    const systemCompanyId =
      await this.getSystemCompanyId();

    const code =
      payload.name
        .trim()
        .toUpperCase()
        .replace(
          /[^A-Z0-9]+/g,
          "_",
        )
        .replace(
          /^_|_$/g,
          "",
        );

    const existing =
      await this.repo.findOne({
        where: {
          company_id:
            systemCompanyId,
          code,
        },
      });

    if (existing) {
      throw new BadRequestException(
        "Kode metode pembayaran sudah digunakan",
      );
    }

    const entity =
      this.repo.create({
        name:
          payload.name.trim(),

        type:
          payload.type,

        icon:
          payload.icon ??
          undefined,

        description:
          payload.description ??
          undefined,

        company_id:
          systemCompanyId,

        tenant_id:
          null,

        is_active:
          true,

        is_public:
          payload.isPublic ??
          false,

        code,
      });

    return this.repo.save(entity);
  }

  /* =====================================================
     UPDATE - COMPANY / UNIT
  ===================================================== */

  async update(
    id: string,
    dto: UpdatePaymentMethodDto,
    companyId: string,
  ) {
    const data =
      await this.repo.findOne({
        where: {
          id,
          company_id: companyId,
          tenant_id: IsNull(),
        },
      });

    if (!data) {
      throw new NotFoundException(
        "Metode pembayaran tidak ditemukan",
      );
    }

    if (dto.name !== undefined) {
      if (!dto.name.trim()) {
        throw new BadRequestException(
          "Nama metode tidak boleh kosong",
        );
      }

      data.name =
        dto.name.trim();

      data.code =
        dto.name
          .trim()
          .toUpperCase()
          .replace(
            /[^A-Z0-9]+/g,
            "_",
          )
          .replace(
            /^_|_$/g,
            "",
          );
    }

    if (dto.type !== undefined) {
      data.type = dto.type;
    }

    if (dto.icon !== undefined) {
      data.icon =
        dto.icon ??
        undefined;
    }

    if (dto.description !== undefined) {
      data.description =
        dto.description ??
        undefined;
    }

    if (dto.is_public !== undefined) {
      data.is_public =
        dto.is_public;
    }

    const saved =
      await this.repo.save(data);

    if (dto.unit_uuids !== undefined) {
      await this.dataSource.query(
        `
          DELETE FROM
            companies.company_unit_payment_methods

          WHERE
            payment_method_id =
              $1::uuid

            AND unit_uuid IN (
              SELECT
                cu.unit_uuid

              FROM
                companies.company_units cu

              WHERE
                cu.company_id =
                  $2::uuid
            )
        `,
        [
          id,
          companyId,
        ],
      );

      await this.addUnitRelations(
        id,
        dto.unit_uuids,
        companyId,
      );
    }

    return {
      ...saved,

      unit_uuids:
        await this.getUnitUuids(
          id,
          companyId,
        ),
    };
  }

  /* =====================================================
     UPDATE - TENANT
  ===================================================== */

  async updateByTenant(
    id: string,
    dto: UpdatePaymentMethodDto,
    tenantId: string,
  ) {
    const data =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    if (dto.name !== undefined) {
      if (!dto.name.trim()) {
        throw new BadRequestException(
          "Nama metode tidak boleh kosong",
        );
      }

      data.name =
        dto.name.trim();

      data.code =
        dto.name
          .trim()
          .toUpperCase()
          .replace(
            /[^A-Z0-9]+/g,
            "_",
          )
          .replace(
            /^_|_$/g,
            "",
          );
    }

    if (dto.type !== undefined) {
      data.type =
        dto.type;
    }

    if (dto.description !== undefined) {
      data.description =
        dto.description ??
        undefined;
    }

    if (dto.is_public !== undefined) {
      data.is_public =
        dto.is_public;
    }

    return this.repo.save(data);
  }

  /* =====================================================
     UPDATE - SYSTEM
  ===================================================== */

  async updateBySystem(
    id: string,
    dto: UpdatePaymentMethodDto,
  ) {
    const data =
      await this.findOneBySystem(id);

    if (dto.name !== undefined) {
      if (!dto.name.trim()) {
        throw new BadRequestException(
          "Nama metode tidak boleh kosong",
        );
      }

      data.name =
        dto.name.trim();

      data.code =
        dto.name
          .trim()
          .toUpperCase()
          .replace(
            /[^A-Z0-9]+/g,
            "_",
          )
          .replace(
            /^_|_$/g,
            "",
          );
    }

    if (dto.type !== undefined) {
      data.type =
        dto.type;
    }

    if (dto.description !== undefined) {
      data.description =
        dto.description ??
        undefined;
    }

    if (dto.is_public !== undefined) {
      data.is_public =
        dto.is_public;
    }

    return this.repo.save(data);
  }

  /* =====================================================
     TOGGLE ACTIVE - COMPANY / UNIT
  ===================================================== */

  async toggleActive(
    id: string,
    companyId: string,
    status: boolean,
  ) {
    const data =
      await this.findById(
        id,
        companyId,
      );

    data.is_active =
      status;

    return this.repo.save(data);
  }

  /* =====================================================
     TOGGLE ACTIVE - TENANT
  ===================================================== */

  async toggleActiveByTenant(
    id: string,
    tenantId: string,
    status: boolean,
  ) {
    const data =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    data.is_active =
      status;

    return this.repo.save(data);
  }

  /* =====================================================
     TOGGLE ACTIVE - SYSTEM
  ===================================================== */

  async toggleActiveBySystem(
    id: string,
    status: boolean,
  ) {
    const data =
      await this.findOneBySystem(id);

    data.is_active =
      status;

    return this.repo.save(data);
  }

  /* =====================================================
     TOGGLE PUBLIC - COMPANY / UNIT
  ===================================================== */

  async togglePublic(
    id: string,
    companyId: string,
    status: boolean,
  ) {
    const data =
      await this.findById(
        id,
        companyId,
      );

    data.is_public =
      status;

    return this.repo.save(data);
  }

  /* =====================================================
     TOGGLE PUBLIC - TENANT
  ===================================================== */

  async togglePublicByTenant(
    id: string,
    tenantId: string,
    status: boolean,
  ) {
    const data =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    data.is_public =
      status;

    return this.repo.save(data);
  }

  /* =====================================================
     TOGGLE PUBLIC - SYSTEM
  ===================================================== */

  async togglePublicBySystem(
    id: string,
    status: boolean,
  ) {
    const data =
      await this.findOneBySystem(id);

    data.is_public =
      status;

    return this.repo.save(data);
  }

  /* =====================================================
     DELETE - COMPANY / UNIT
  ===================================================== */

  async remove(
    id: string,
    companyId: string,
  ) {
    const data =
      await this.findById(
        id,
        companyId,
      );

    await this.dataSource.query(
      `
        DELETE FROM
          companies.company_unit_payment_methods

        WHERE
          payment_method_id =
            $1::uuid
      `,
      [id],
    );

    await this.repo.remove(data);

    return {
      message:
        "Metode pembayaran berhasil dihapus",
    };
  }

  /* =====================================================
     DELETE - TENANT
  ===================================================== */

  async removeByTenant(
    id: string,
    tenantId: string,
  ) {
    const data =
      await this.findOneByTenant(
        id,
        tenantId,
      );

    await this.repo.remove(data);

    return {
      message:
        "Metode pembayaran berhasil dihapus",
    };
  }

  /* =====================================================
     DELETE - SYSTEM
  ===================================================== */

  async removeBySystem(
    id: string,
  ) {
    const data =
      await this.findOneBySystem(id);

    await this.repo.remove(data);

    return {
      message:
        "Metode pembayaran berhasil dihapus",
    };
  }
}
