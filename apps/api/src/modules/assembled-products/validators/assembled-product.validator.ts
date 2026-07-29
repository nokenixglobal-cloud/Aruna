//===========================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\validators\assembled-product.validator.ts
//===========================================================================================

import { BadRequestException } from '@nestjs/common';
import { CreateAssembledProductDto } from '../dto/create-assembled-product.dto';
import { UpdateAssembledProductDto } from '../dto/update-assembled-product.dto';

export class AssembledProductValidator {
  /* =========================
   * CREATE VALIDATION
   * ========================= */
  static validateCreate(dto: CreateAssembledProductDto) {
    if (!dto.product_type_id) {
      throw new BadRequestException(
        'product_type_id wajib diisi',
      );
    }

    if (!dto.name || !dto.name.trim()) {
      throw new BadRequestException(
        'Nama produk rakitan wajib diisi',
      );
    }

    if (
      dto.production_type &&
      !['custom', 'semi_custom', 'mass_production'].includes(
        dto.production_type,
      )
    ) {
      throw new BadRequestException(
        'production_type tidak valid',
      );
    }
  }

  /* =========================
   * UPDATE VALIDATION
   * ========================= */
  static validateUpdate(dto: UpdateAssembledProductDto) {
    if (
      dto.production_type &&
      !['custom', 'semi_custom', 'mass_production'].includes(
        dto.production_type,
      )
    ) {
      throw new BadRequestException(
        'production_type tidak valid',
      );
    }

    if (
      dto.name !== undefined &&
      !dto.name.trim()
    ) {
      throw new BadRequestException(
        'Nama produk rakitan tidak boleh kosong',
      );
    }
  }
}
