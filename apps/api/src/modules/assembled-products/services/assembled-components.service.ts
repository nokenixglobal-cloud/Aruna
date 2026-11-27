//=========================================================================================
// apps\api\src\modules\assembled-products\services\assembled-components.service.ts
//=========================================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { AssembledProductsRepository } from '../repositories/assembled-products.repository';
import { AssembledComponentRepository } from '../repositories/assembled-component.repository';

import { AddAssembledComponentDto } from '../dto/add-assembled-component.dto';
import { AssembledComponentEntity } from '../entities/assembled-component.entity';

@Injectable()
export class AssembledComponentsService {
  constructor(
    private readonly assembledRepo: AssembledProductsRepository,
    private readonly componentRepo: AssembledComponentRepository,
  ) {}

  /* =====================================================
   * SCOPE VALIDATION
   *
   * TENANT:
   *   tenant_id NOT NULL
   *   unit_uuid  NULL
   *
   * UNIT:
   *   tenant_id NULL
   *   unit_uuid NOT NULL
   * ===================================================== */

  private resolveScope(
    tenant_id?: string | null,
    unit_uuid?: string | null,
  ) {
    const tenantId =
      tenant_id?.trim() || null;

    const unitUuid =
      unit_uuid?.trim() || null;

    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (
      (hasTenant && hasUnit) ||
      (!hasTenant && !hasUnit)
    ) {
      throw new BadRequestException(
        'tenant_id atau unit_uuid wajib diisi, hanya salah satu',
      );
    }

    return {
      tenant_id: tenantId,
      unit_uuid: unitUuid,
    };
  }

  /* =====================================================
   * LIST COMPONENTS
   * ===================================================== */

  async findAll(
    assembledProductId: string,
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ): Promise<{
    data: AssembledComponentEntity[];
  }> {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    const assembled =
      await this.assembledRepo.findByIdAndScope(
        assembledProductId,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!assembled) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    const data =
      await this.componentRepo.findAllByAssembledProduct(
        assembledProductId,
        scope.tenant_id,
        scope.unit_uuid,
      );

    return {
      data,
    };
  }

  /* =====================================================
   * REPLACE COMPONENTS
   * ===================================================== */

  async replace(
    assembledProductId: string,
    items: AddAssembledComponentDto[],
    user: any,
    tenant_id?: string,
    unit_uuid?: string,
  ) {
    const scope =
      this.resolveScope(
        tenant_id,
        unit_uuid,
      );

    /* ==========================================
     * VALIDATE PARENT
     * ========================================== */

    const assembled =
      await this.assembledRepo.findByIdAndScope(
        assembledProductId,
        scope.tenant_id,
        scope.unit_uuid,
      );

    if (!assembled) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    if (!Array.isArray(items)) {
      throw new BadRequestException(
        'Invalid components payload',
      );
    }

    /* ==========================================
     * PARENT OWNERSHIP
     *
     * Component selalu mengikuti parent.
     * ========================================== */

    const parentTenantId =
      assembled.tenant_id ?? null;

    const parentUnitUuid =
      assembled.unit_uuid ?? null;

    /* ==========================================
     * GUARD XOR PARENT
     * ========================================== */

    if (
      (!parentTenantId &&
        !parentUnitUuid) ||
      (parentTenantId &&
        parentUnitUuid)
    ) {
      throw new BadRequestException(
        'Scope assembled product tidak valid',
      );
    }

    /* ==========================================
     * GUARD REQUEST SCOPE
     * ========================================== */

    if (
      parentTenantId !==
        scope.tenant_id ||
      parentUnitUuid !==
        scope.unit_uuid
    ) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }

    return this.componentRepo.manager.transaction(
      async (trx) => {
        /* ==========================================
         * 1. DELETE OLD COMPONENTS
         * ========================================== */

        await trx.delete(
          AssembledComponentEntity,
          {
            assembled_product_id:
              assembledProductId,
          },
        );

        /* ==========================================
         * 2. CREATE COMPONENT SNAPSHOT
         * ========================================== */

        const entities =
          items.map(
            (item) => {
              const quantity =
                Number(
                  item.quantity ?? 0,
                );

              const costPerUnit =
                Number(
                  item.cost_per_unit ?? 0,
                );

              return trx.create(
                AssembledComponentEntity,
                {
                  assembled_product_id:
                    assembledProductId,

                  /* Ownership mengikuti parent */
                  tenant_id:
                    parentTenantId,

                  unit_uuid:
                    parentUnitUuid,

                  product_id:
                    item.product_id ??
                    null,

                  variant_id:
                    item.variant_id ??
                    null,

                  name:
                    item.name,

                  quantity,

                  coefficient:
                    quantity,

                  cost_per_unit:
                    costPerUnit,

                  unit_price:
                    costPerUnit,

                  unit_name:
                    item.unit_name ??
                    null,
                },
              );
            },
          );

        /* ==========================================
         * 3. SAVE
         * ========================================== */

        const saved =
          entities.length
            ? await trx.save(
                AssembledComponentEntity,
                entities,
              )
            : [];

        return {
          success: true,

          assembled_product_id:
            assembledProductId,

          total:
            saved.length,

          components:
            saved,
        };
      },
    );
  }
}