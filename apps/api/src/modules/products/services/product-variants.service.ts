//============================================================================
// D:\aruna\apps\api\src\modules\products\services\product-variants.service.ts
//============================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { ProductsRepository } from '../repositories/products.repository';
import { ProductVariantsRepository } from '../repositories/product-variants.repository';
import { ProductVariantEntity } from '../entities/product-variant.entity';

import { CreateVariantDto } from '../dto/product-variants/create-variant.dto';
import { UpdateVariantDto } from '../dto/product-variants/update-variant.dto';
import { BulkUpsertVariantDto } from '../dto/product-variants/bulk-upsert-variant.dto';

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(ProductsRepository)
    private readonly productsRepo: ProductsRepository,

    @InjectRepository(ProductVariantsRepository)
    private readonly variantsRepo: ProductVariantsRepository,
  ) {}

  /* ================= CREATE ================= */
  async create(productId: string, dto: CreateVariantDto) {
    const product = await this.productsRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const name =
      dto.name ||
      [
        dto.attributes?.warna,
        dto.attributes?.ukuran,
        dto.attributes?.dimensi,
        dto.attributes?.satuan,
      ]
        .filter(Boolean)
        .join(' - ');

    const existing = dto.sku
      ? await this.variantsRepo.findOne({
          where: { product_id: productId, sku: dto.sku },
        })
      : null;

    if (existing) {
      throw new BadRequestException(
        `Variant dengan SKU ${dto.sku} sudah ada`,
      );
    }

    const variant = this.variantsRepo.create({
      product: product,

      name,
      sku: dto.sku ?? null,
      price: dto.price ?? 0,

      attributes: {
        warna: dto.attributes?.warna || null,
        ukuran: dto.attributes?.ukuran || null,
        dimensi: dto.attributes?.dimensi || null,
        satuan: dto.attributes?.satuan || null,
        barcode: dto.attributes?.barcode || null,
        konversi: dto.attributes?.konversi || 1,
      },
    });

    return this.variantsRepo.save(variant);
  }

  /* ================= UPDATE ================= */
  async update(
    productId: string,
    variantId: string,
    dto: UpdateVariantDto,
  ) {
    const variant = await this.variantsRepo.findOneByIdAndProduct(
      variantId,
      productId,
    );

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    Object.assign(variant, {
      name: dto.name ?? variant.name,
      sku: dto.sku ?? variant.sku,
      price: dto.price ?? variant.price,
      attributes: {
        ...variant.attributes,
        ...dto.attributes,
      },
    });

    return this.variantsRepo.save(variant);
  }

  /* ================= BULK UPSERT ================= */
  async bulkUpsert(
    productId: string,
    dto: BulkUpsertVariantDto,
  ) {
    const product = await this.productsRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const results: ProductVariantEntity[] = [];

    for (const item of dto.variants) {
      if (item.id) {
        const existing =
          await this.variantsRepo.findOneByIdAndProduct(
            item.id,
            productId,
          );

        if (!existing) {
          throw new BadRequestException(
            `Variant ${item.id} not found`,
          );
        }

        Object.assign(existing, {
          name: item.name ?? existing.name,
          sku: item.sku ?? existing.sku,
          price: item.price ?? existing.price,
          attributes: {
            ...existing.attributes,
            ...item.attributes,
          },
        });

        const saved = await this.variantsRepo.save(existing);
        results.push(saved);
      } else {
        const name =
          item.name ||
          [
            item.attributes?.warna,
            item.attributes?.ukuran,
            item.attributes?.dimensi,
            item.attributes?.satuan,
          ]
            .filter(Boolean)
            .join(' - ');

        const created = this.variantsRepo.create({
          product: product,

          name,
          sku: item.sku ?? null,
          price: item.price ?? 0,

          attributes: {
            warna: item.attributes?.warna || null,
            ukuran: item.attributes?.ukuran || null,
            dimensi: item.attributes?.dimensi || null,
            satuan: item.attributes?.satuan || null,
            barcode: item.attributes?.barcode || null,
            konversi: item.attributes?.konversi || 1,
          },
        });

        const saved = await this.variantsRepo.save(created);
        results.push(saved);
      }
    }

    return {
      success: true,
      product_id: productId,
      total: results.length,
      variants: results,
    };
  }
}