//=====================================================================================
// apps/web/shared/unit-features/products/product-preview/utils/productPreview.utils.ts
//=====================================================================================

import type {
  ProductCreateForm,
} from "../../products-create/types/productCreate.types";
import type { ProductMultiUnitRow } from "../../products-create/types/productCreate.types";

import type {
  ProductPreviewData,
} from "../types/productPreview.types";
import { toLocalPromoDate } from "../../product-form/productPromoDates";

/**
 * Normalisasi detail produk dari API
 * menjadi struktur yang siap dipakai
 * oleh halaman preview.
 *
 * Prinsip:
 * - Jangan membuang field penting dari API.
 * - Support snake_case dan camelCase.
 * - Existing media dipisahkan dari File baru.
 * - Master/reference object tetap digunakan bila tersedia.
 */
export function normalizeProductPreview(
  result: any,
): ProductPreviewData {
  const product =
    result?.data?.data ??
    result?.data ??
    result ??
    {};

  const id = String(
    product?.id ?? "",
  );

  const units = Array.isArray(
    product?.units,
  )
    ? product.units
    : [];

  const variants = Array.isArray(
    product?.variants,
  )
    ? product.variants
    : [];

  // =====================================================
  // BASE UNIT
  // =====================================================

  const baseUnitRaw =
    product?.base_unit_id ??
    units.find(
      (unit: any) =>
        unit?.is_base === true ||
        unit?.isBase === true
    )?.unit_id ??
    "";

  const baseUnit =
    baseUnitRaw
      ? String(baseUnitRaw)
      : undefined;

  // =====================================================
  // MULTI / ALTERNATIVE UNITS
  // =====================================================

const alternativeUnits: ProductMultiUnitRow[] =
  units
    .filter(
      (unit: any) =>
        !(
          unit?.is_base === true ||
          unit?.isBase === true
        ),
    )
    .map(
      (unit: any) => ({
        temp_id: String(
          unit?.id ??
          unit?.unit_id ??
          unit?.unitId ??
          crypto.randomUUID()
        ),

        unit_id: String(
          unit?.unit_id ??
          unit?.unitId ??
          unit?.id ??
          ""
        ),

        conversion:
          unit?.conversion ??
          unit?.conversion_value ??
          unit?.conversionValue ??
          unit?.quantity ??
          1,

        barcode:
          unit?.barcode ??
          unit?.unit_barcode ??
          unit?.unitBarcode ??
          "",

        cost_price:
          unit?.cost_price ??
          unit?.costPrice ??
          "",

        price:
          unit?.price ??
          unit?.selling_price ??
          unit?.sellingPrice ??
          "",

        is_base: false,
      }),
    );

  // =====================================================
  // VARIANT
  // =====================================================

  const useVariant =
    product?.use_variant === true ||
    product?.useVariant === true ||
    product?.price_mode === "VARIANT" ||
    product?.priceMode === "VARIANT" ||
    variants.length > 0;

  // =====================================================
  // GALLERY
  // =====================================================

  const gallerySource: any[] = [];

  /**
   * Primary image.
   */
  const primaryImage =
    product?.image_url ??
    product?.imageUrl ??
    product?.main_image_url ??
    product?.mainImageUrl ??
    product?.image ??
    null;

  if (primaryImage) {
    if (
      typeof primaryImage === "string"
    ) {
      gallerySource.push(
        primaryImage,
      );
    } else {
      gallerySource.push(
        primaryImage,
      );
    }
  }

  /**
   * Gallery.
   */
  if (
    Array.isArray(
      product?.gallery,
    )
  ) {
    gallerySource.push(
      ...product.gallery,
    );
  } else if (
    Array.isArray(
      product?.images,
    )
  ) {
    gallerySource.push(
      ...product.images,
    );
  }

  /**
   * Normalize media URL dan buang duplikat.
   */
  const existingGallery =
    gallerySource
      .map((image: any) => {
        if (
          typeof image === "string"
        ) {
          return image;
        }

        return (
          image?.url ??
          image?.image_url ??
          image?.imageUrl ??
          image?.src ??
          ""
        );
      })
      .filter(
        (
          url,
        ): url is string =>
          typeof url === "string" &&
          url.trim().length > 0,
      )
      .filter(
        (
          url,
          index,
          array,
        ) =>
          array.indexOf(url) ===
          index,
      );

  // =====================================================
  // VIDEO
  // =====================================================

  const rawVideoUrl =
    product?.video_url ??
    product?.videoUrl ??
    product?.video?.url ??
    product?.video?.video_url ??
    null;

  const existingVideoUrl =
    typeof rawVideoUrl === "string" &&
    rawVideoUrl.trim().length > 0
      ? rawVideoUrl
      : null;

  // =====================================================
  // CATEGORY
  // =====================================================

  const categoryId =
    product?.category_id ??
    product?.categoryId ??
    product?.category?.id ??
    product?.product_category_id ??
    product?.productCategoryId ??
    "";

  // =====================================================
  // PRODUCT TYPE
  // =====================================================

  const productTypeId =
    product?.product_type_id ??
    product?.productTypeId ??
    product?.product_type?.id ??
    product?.productType?.id ??
    "";

  // =====================================================
  // BRAND
  // =====================================================

  const brand =
    product?.brand?.name ??
    product?.brand_name ??
    product?.brandName ??
    product?.brand?.brand_name ??
    product?.brand?.label ??
    (
      typeof product?.brand === "string"
        ? product.brand
        : ""
    );

  // =====================================================
  // CONDITION
  // =====================================================

  const condition =
    product?.condition ??
    product?.product_condition ??
    product?.productCondition ??
    "baru";

  // =====================================================
  // PRICING
  // =====================================================

  const costPrice =
    product?.cost_price ??
    product?.costPrice ??
    product?.purchase_price ??
    product?.purchasePrice ??
    "";

  const price =
    product?.price ??
    product?.selling_price ??
    product?.sellingPrice ??
    product?.sale_price ??
    product?.salePrice ??
    "";

  const discount =
    product?.discount ??
    product?.discount_value ??
    product?.discountValue ??
    "";

  // =====================================================
  // INVENTORY
  // =====================================================

  const stock =
    product?.stock ??
    product?.current_stock ??
    product?.currentStock ??
    product?.opening_stock ??
    product?.openingStock ??
    "";

  const minStock =
    product?.min_stock ??
    product?.minStock ??
    product?.minimum_stock ??
    product?.minimumStock ??
    "";

  // =====================================================
  // WAREHOUSE
  // =====================================================

  const warehouseId =
    product?.warehouse_id ??
    product?.warehouse?.id ??
    "";

  const showcaseId =
    product?.showcase_id ??
    product?.showcaseId ??
    product?.showcase?.id ??
    "";

  // =====================================================
  // SUPPLIER
  // =====================================================

  const supplierId =
    product?.supplier_id ??
    product?.supplierId ??
    product?.supplier_uuid ??
    product?.supplierUuid ??
    product?.supplier?.id ??
    product?.supplier?.supplier_uuid ??
    null;

  // =====================================================
  // FORM
  // =====================================================

  const form: ProductCreateForm = {
    categoryId:
      categoryId
        ? String(categoryId)
        : "",

    productTypeId:
      productTypeId
        ? String(productTypeId)
        : "",

    name:
      product?.name ??
      product?.product_name ??
      product?.productName ??
      "",

    brand,

    condition,

    sku:
      product?.sku ??
      "",

    barcode:
      product?.barcode ??
      "",

    baseUnit,

    weight:
      product?.weight ??
      "",

    multiUnits:
      alternativeUnits,

    useVariant,

    useMultiUnit:
      !useVariant &&
      alternativeUnits.length > 0,

    useFlashSale: Number(product?.discount_price ?? 0) > 0,

    costPrice,

    price,

    discount,

    discountPrice:
      product?.discount_price ??
      "",

    discountStartAt:
      toLocalPromoDate(product?.discount_start_at),

    discountEndAt:
      toLocalPromoDate(product?.discount_end_at),

    stock,

    minStock,

    warehouseId:
      warehouseId
        ? String(warehouseId)
        : undefined,

    showcaseId:
      showcaseId
        ? String(showcaseId)
        : undefined,

    supplierId:
      supplierId
        ? String(supplierId)
        : null,

    /**
     * Existing images menggunakan
     * existingGallery.
     */
    gallery: [],

    /**
     * Existing video menggunakan
     * existingVideoUrl.
     */
    video: null,

    shortDescription:
      product?.short_description ??
      product?.shortDescription ??
      product?.summary ??
      "",

    description:
      product?.description ??
      product?.detail ??
      product?.details ??
      "",

    loading: false,
  };

  // =====================================================
  // RETURN
  // =====================================================

  return {
    id,
    form,
    existingGallery,
    existingVideoUrl,

    variants,

    units,

    category:
      product?.category ??
      null,

    productType:
      product?.product_type ??
      product?.productType ??
      null,

    supplier:
      product?.supplier ??
      null,

    warehouse:
      product?.warehouse ??
      null,

    showcase:
      product?.showcase ??
      null,

    rawProduct: product,
  };
}

// =====================================================
// HELPERS
// =====================================================

/**
 * Mengambil nama kategori dari data produk.
 */
export function getProductCategoryName(
  product: any,
): string {
  return (
    product?.category?.name ??
    product?.category_name ??
    product?.categoryName ??
    ""
  );
}

/**
 * Mengambil nama jenis produk.
 */
export function getProductTypeName(
  product: any,
): string {
  return (
    product?.product_type?.name ??
    product?.productType?.name ??
    product?.product_type_name ??
    product?.productTypeName ??
    ""
  );
}

/**
 * Mengambil nama supplier.
 */
export function getProductSupplierName(
  product: any,
): string {
  return (
    product?.supplier?.name ??
    product?.supplier?.supplier_name ??
    product?.supplier_name ??
    product?.supplierName ??
    ""
  );
}

/**
 * Mengambil nama gudang.
 */
export function getProductWarehouseName(
  product: any,
): string {
  return (
    product?.warehouse?.name ??
    product?.warehouse?.warehouse_name ??
    product?.warehouse_name ??
    product?.warehouseName ??
    ""
  );
}

