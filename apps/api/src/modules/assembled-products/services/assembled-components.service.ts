//=========================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\services\assembled-components.service.ts
//==========================================================================================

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

  /* =========================
   * LIST COMPONENTS
   * ========================= */
  async findAll(
    assembledProductId: string,
    user: any,
    unit_uuid: string,
  ): Promise<{ data: AssembledComponentEntity[] }> {
    const assembled =
      await this.assembledRepo.findByIdAndTenant(
        assembledProductId,
        user.tenant_id,
      );

    if (!assembled) {
      throw new NotFoundException(
        'Assembled product not found',
      );
    }
    if (assembled.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Assembled product not found'
      );
    }
    const data =
      await this.componentRepo.findAllByAssembledProduct(
        assembledProductId,
      );

    return { data };
  }

  /* =========================
   * REPLACE COMPONENTS (FINAL ALIGN FE)
   * ========================= */
  async replace(
    assembledProductId: string,
    items: AddAssembledComponentDto[],
    user: any,
    unit_uuid: string,
  ) {
    const assembled =
      await this.assembledRepo.findByIdAndTenant(
        assembledProductId,
        user.tenant_id,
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
    if (assembled.unit_uuid !== unit_uuid) {
      throw new NotFoundException(
        'Assembled product not found'
      );
    }
    return this.componentRepo.manager.transaction(
      async (trx) => {
        /* 1️⃣ DELETE OLD */
        await trx.delete(AssembledComponentEntity, {
          assembled_product_id: assembledProductId,
        });

        /* 2️⃣ CREATE NEW SNAPSHOT */
        const entities = items.map((item) =>
          trx.create(AssembledComponentEntity, {
            assembled_product_id: assembledProductId,
            tenant_id: user.tenant_id,

            product_id: item.product_id ?? null,
            name: item.name,

            quantity: Number(item.quantity || 0),
            cost_per_unit: Number(item.cost_per_unit || 0),

            unit_uuid: item.unit_uuid ?? assembled.unit_uuid ?? null,
          }),
        );

        const saved = await trx.save(entities);

        return {
          success: true,
          assembled_product_id: assembledProductId,
          total: saved.length,
          components: saved,
        };
      },
    );
  }
}