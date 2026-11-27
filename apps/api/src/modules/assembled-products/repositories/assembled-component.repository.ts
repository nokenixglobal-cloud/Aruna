//================================================================================================
// apps\api\src\modules\assembled-products\repositories\assembled-component.repository.ts
//================================================================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

import { AssembledComponentEntity } from '../entities/assembled-component.entity';

@Injectable()
export class AssembledComponentRepository extends Repository<AssembledComponentEntity> {
  constructor(
    private readonly dataSource: DataSource,
  ) {
    super(
      AssembledComponentEntity,
      dataSource.createEntityManager(),
    );
  }

  /* =====================================================
   * SCOPE HELPER
   *
   * TENANT:
   *   tenant_id NOT NULL
   *   unit_uuid  NULL
   *
   * UNIT:
   *   tenant_id NULL
   *   unit_uuid NOT NULL
   * ===================================================== */

  private validateScope(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const normalizedTenantId =
      tenantId?.trim() || null;

    const normalizedUnitUuid =
      unitUuid?.trim() || null;

    const hasTenant =
      !!normalizedTenantId;

    const hasUnit =
      !!normalizedUnitUuid;

    if (
      (hasTenant && hasUnit) ||
      (!hasTenant && !hasUnit)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return {
      tenantId: normalizedTenantId,
      unitUuid: normalizedUnitUuid,
    };
  }

  /* =====================================================
   * FIND ALL BY ASSEMBLED PRODUCT
   * ===================================================== */

  async findAllByAssembledProduct(
    assembledProductId: string,
    tenantId?: string | null,
    unitUuid?: string | null,
  ): Promise<AssembledComponentEntity[]> {
    const scope =
      this.validateScope(
        tenantId,
        unitUuid,
      );

    const qb =
      this.createQueryBuilder('c')
        .where(
          'c.assembled_product_id = :id',
          {
            id: assembledProductId,
          },
        );

    if (scope.tenantId) {
      qb.andWhere(
        'c.tenant_id = :tenantId',
        {
          tenantId: scope.tenantId,
        },
      );

      qb.andWhere(
        'c.unit_uuid IS NULL',
      );
    }

    if (scope.unitUuid) {
      qb.andWhere(
        'c.unit_uuid = :unitUuid',
        {
          unitUuid: scope.unitUuid,
        },
      );

      qb.andWhere(
        'c.tenant_id IS NULL',
      );
    }

    return qb
      .orderBy(
        'c.created_at',
        'ASC',
      )
      .getMany();
  }

  /* =====================================================
   * DELETE BY ASSEMBLED PRODUCT
   *
   * Dipakai hanya setelah parent sudah divalidasi.
   * ===================================================== */

  async deleteByAssembledProduct(
    assembledProductId: string,
  ): Promise<void> {
    await this.createQueryBuilder()
      .delete()
      .from(
        AssembledComponentEntity,
      )
      .where(
        'assembled_product_id = :id',
        {
          id: assembledProductId,
        },
      )
      .execute();
  }

  /* =====================================================
   * DELETE BY ASSEMBLED PRODUCT + SCOPE
   * ===================================================== */

  async deleteByAssembledProductAndScope(
    assembledProductId: string,
    tenantId?: string | null,
    unitUuid?: string | null,
  ): Promise<void> {
    const scope =
      this.validateScope(
        tenantId,
        unitUuid,
      );

    const qb =
      this.createQueryBuilder()
        .delete()
        .from(
          AssembledComponentEntity,
        )
        .where(
          'assembled_product_id = :id',
          {
            id: assembledProductId,
          },
        );

    if (scope.tenantId) {
      qb.andWhere(
        'tenant_id = :tenantId',
        {
          tenantId: scope.tenantId,
        },
      );

      qb.andWhere(
        'unit_uuid IS NULL',
      );
    }

    if (scope.unitUuid) {
      qb.andWhere(
        'unit_uuid = :unitUuid',
        {
          unitUuid: scope.unitUuid,
        },
      );

      qb.andWhere(
        'tenant_id IS NULL',
      );
    }

    await qb.execute();
  }
}