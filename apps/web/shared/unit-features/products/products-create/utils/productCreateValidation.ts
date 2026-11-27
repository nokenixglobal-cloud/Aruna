// ===================================================
// apps\web\shared\unit-features\products\products-create\utils\productCreateValidation.ts
// ===================================================

import type { ProductCreateForm } from "../types/productCreate.types";
import { toProductNumber } from "./productNumber";

export type ProductCreateValidationResult =
  | {
      valid: true;
    }
  | {
      valid: false;
      message: string;
    };

/**
 * Validate product creation form.
 *
 * This function intentionally contains no React/UI logic.
 * The caller decides how to display the validation message.
 */
export function validateProductCreateForm(
  form: ProductCreateForm,
  unitId: string
): ProductCreateValidationResult {
  if (!form.name.trim()) {
    return {
      valid: false,
      message: "Nama produk wajib diisi",
    };
  }

  if (!form.productTypeId) {
    return {
      valid: false,
      message: "Jenis produk wajib dipilih",
    };
  }

  if (!form.categoryId) {
    return {
      valid: false,
      message: "Kategori wajib dipilih",
    };
  }

  if (!unitId) {
    return {
      valid: false,
      message: "Unit tidak valid",
    };
  }

  const hasFlashSale = !form.useVariant && form.useFlashSale;
  if (hasFlashSale) {
    if (form.useVariant) {
      return { valid: false, message: "Flash Sale saat ini hanya tersedia untuk produk tanpa varian." };
    }
    const regularPrice = toProductNumber(form.price);
    const salePrice = toProductNumber(form.discountPrice);
    if (regularPrice === null || salePrice === null || salePrice <= 0 || salePrice >= regularPrice) {
      return { valid: false, message: "Harga promo harus lebih dari 0 dan lebih rendah dari harga normal." };
    }
    if (!form.discountStartAt || !form.discountEndAt) {
      return { valid: false, message: "Tanggal mulai dan akhir promo wajib diisi." };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.discountStartAt) || !/^\d{4}-\d{2}-\d{2}$/.test(form.discountEndAt) || form.discountEndAt < form.discountStartAt) {
      return { valid: false, message: "Tanggal akhir promo tidak boleh sebelum tanggal mulai." };
    }
  }

  /**
   * Variant products do not require the simple-product
   * inventory fields at this stage.
   */
  if (form.useVariant) {
    return {
      valid: true,
    };
  }

  if (!form.baseUnit) {
    return {
      valid: false,
      message: "Satuan dasar wajib dipilih",
    };
  }

  if (!form.warehouseId) {
    return {
      valid: false,
      message: "Gudang wajib dipilih",
    };
  }

  const price = toProductNumber(form.price);

  if (price === null || price <= 0) {
    return {
      valid: false,
      message: "Harga jual wajib diisi",
    };
  }

  if (
    form.stock === "" ||
    form.stock === null ||
    form.stock === undefined
  ) {
    return {
      valid: false,
      message: "Stok wajib diisi",
    };
  }

  /**
   * Validate alternative units when multi-unit is enabled.
   *
   * The form hook may create an empty alternative-unit row
   * automatically, so every non-base row must have a valid
   * unit and conversion value before submission.
   */
  if (form.useMultiUnit) {
    const alternativeUnits = form.multiUnits.filter(
      (row) => !row.is_base
    );

    for (const row of alternativeUnits) {
      if (!row.unit_id) {
        return {
          valid: false,
          message: "Satuan alternatif belum dipilih",
        };
      }

      const conversion = toProductNumber(row.conversion);

      if (conversion === null || conversion <= 0) {
        return {
          valid: false,
          message:
            "Konversi satuan alternatif harus lebih dari 0",
        };
      }
    }
  }

  return {
    valid: true,
  };
}

