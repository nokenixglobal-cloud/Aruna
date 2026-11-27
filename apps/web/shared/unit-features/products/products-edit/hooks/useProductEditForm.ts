// ===================================================
// apps/web/shared/unit-features/products/products-edit/hooks/useProductEditForm.ts
// ===================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  fetchProductDetail,
} from "../services/productEdit.service";

import type {
  ProductEditForm,
  ProductEditLoadingState,
} from "../types/productEdit.types";

import type {
  ProductCreateForm,
} from "../../products-create/types/productCreate.types";
import { toLocalPromoDate } from "../../product-form/productPromoDates";

function createEmptyProductForm(): ProductEditForm {
  return {
    categoryId: "",
    productTypeId: "",

    name: "",
    brand: "",
    condition: "baru",

    sku: "",
    barcode: "",
    baseUnit: undefined,
    weight: "",

    multiUnits: [],

    useVariant: false,
    useMultiUnit: false,
    useFlashSale: false,

    costPrice: "",
    price: "",
    discount: "",
    discountPrice: "",
    discountStartAt: "",
    discountEndAt: "",

    stock: "",
    minStock: "",

    warehouseId: undefined,
    showcaseId: undefined,
    supplierId: null,

    gallery: [],

    /**
     * Video baru yang dipilih user.
     */
    video: null,

    /**
     * URL video yang sudah tersimpan.
     */
    existingVideoUrl: null,

    /**
     * URL video untuk mempertahankan
     * video lama pada payload.
     */
    video_url: null,

    shortDescription: "",
    description: "",

    loading: false,
  };
}

/**
 * Normalize response API menjadi bentuk form.
 */
function normalizeProductToForm(
  result: any,
): ProductEditForm {
  const product =
    result?.data ?? result;

  const variants =
    Array.isArray(product?.variants)
      ? product.variants
      : [];

  const units =
    Array.isArray(product?.units)
      ? product.units
      : [];

  const inventoryStocks =
    Array.isArray(product?.inventory_stocks)
      ? product.inventory_stocks
      : Array.isArray(product?.inventoryStocks)
        ? product.inventoryStocks
        : Array.isArray(product?.stocks)
          ? product.stocks
          : [];

  const primaryStock =
    inventoryStocks[0] ?? null;

  const useVariant =
    product?.use_variant === true ||
    product?.price_mode === "VARIANT" ||
    variants.length > 0;

  const baseUnit =
    product?.base_unit_id;

  const alternativeUnits =
    units
      .filter(
        (unit: any) =>
          unit?.is_base !== true,
      )
      .map(
        (
          unit: any,
          index: number,
        ) => ({
          temp_id:
            String(
              unit?.id ??
                `existing-unit-${index}`,
            ),

          unit_id: String(
            unit?.unit_id ??
              unit?.id ??
              "",
          ),

          conversion:
            unit?.conversion ??
            1,

          sku:
            unit?.sku ??
            "",

          barcode:
            unit?.barcode ??
            "",

          cost_price:
            unit?.cost_price ??
            "",

          price:
            unit?.price ??
            "",

          is_base: false,
        }),
      );

  /**
   * Existing video dari database.
   */
  const existingVideoUrl =
    product?.video_url ??
    product?.videoUrl ??
    null;

  return {
    categoryId: String(
      product?.product_category_id ??
        product?.category_id ??
        product?.category?.id ??
        "",
    ),

    productTypeId: String(
      product?.product_type_id ??
        product?.product_type?.id ??
        "",
    ),

    name:
      product?.name ??
      "",

    brand: String(
      product?.brand_id ??
        product?.brand?.id ??
        "",
    ),

    condition:
      product?.condition ??
      "baru",

    sku:
      product?.sku ??
      "",

    barcode:
      product?.barcode ??
      "",

    baseUnit:
      baseUnit
        ? String(baseUnit)
        : undefined,

    weight:
      product?.weight ?? "",

    multiUnits:
      alternativeUnits,

    useVariant,

    useMultiUnit:
      !useVariant &&
      alternativeUnits.length > 0,

    useFlashSale: Boolean(Number(product?.discount_price ?? 0) > 0),

    costPrice:
      product?.cost_price ??
      "",

    price:
      product?.price ??
      "",

    discount:
      product?.discount ??
      "",

    discountPrice:
      product?.discount_price ??
      "",

    discountStartAt:
      toLocalPromoDate(product?.discount_start_at),

    discountEndAt:
      toLocalPromoDate(product?.discount_end_at),

    stock:
      primaryStock?.qty_on_hand ??
      product?.stock ??
      product?.opening_stock ??
      "",

    minStock:
      product?.min_stock ??
      "",

    warehouseId:
      primaryStock?.warehouse_id
        ? String(
            primaryStock.warehouse_id,
          )
        : product?.warehouse_id
          ? String(
              product.warehouse_id,
            )
          : undefined,

    showcaseId:
      primaryStock?.showcase_id
        ? String(
            primaryStock.showcase_id,
          )
        : product?.showcase_id
          ? String(
              product.showcase_id,
            )
          : undefined,

    supplierId:
      product?.supplier_uuid ??
      product?.supplier_id ??
      product?.supplier?.supplier_uuid ??
      product?.supplier?.id ??
      null,

    /**
     * Hanya file baru.
     */
    gallery: [],

    /**
     * Hanya file video baru.
     */
    video: null,

    /**
     * Video lama dari database.
     */
    existingVideoUrl,

    /**
     * Pertahankan URL video lama.
     */
    video_url:
      existingVideoUrl,

    shortDescription:
      product?.short_description ??
      "",

    description:
      product?.description ??
      "",

    loading: false,
  };
}

type UseProductEditFormParams = {
  apiEndpoint: string;
  productId: string;
  tenantId?: string;
  unitUuid?: string;
};

export function useProductEditForm({
  apiEndpoint,
  productId,
  tenantId,
  unitUuid,
}: UseProductEditFormParams) {
  const [
    form,
    setForm,
  ] = useState<ProductEditForm>(
    createEmptyProductForm,
  );

  const [
    loading,
    setLoading,
  ] =
    useState<ProductEditLoadingState>({
      product: true,
      submitting: false,
      uploading: false,
    });

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /**
   * Existing gallery URL.
   */
  const [
    existingGallery,
    setExistingGallery,
  ] = useState<string[]>([]);

  /**
   * Existing video URL.
   */
  const [
    existingVideoUrl,
    setExistingVideoUrl,
  ] = useState<string | null>(null);

  /**
   * Load existing product.
   */
  const loadProduct = useCallback(async () => {
    setLoading((prev) => ({
      ...prev,
      product: true,
    }));

    setError(null);

    try {
      const result =
        await fetchProductDetail({
          apiEndpoint,
          productId,
          tenantId,
          unitUuid,
        });

      const product =
        result?.data ?? result;

      const gallerySource = [
        ...(Array.isArray(
          product?.gallery,
        )
          ? product.gallery
          : []),

        ...(Array.isArray(
          product?.images,
        )
          ? product.images
          : []),

        ...(product?.image_url
          ? [product.image_url]
          : []),
      ];

      const galleryUrls =
        Array.from(
          new Set(
            gallerySource
              .map(
                (
                  item: unknown,
                ) => {
                  if (
                    typeof item ===
                    "string"
                  ) {
                    return item.trim();
                  }

                  if (
                    item &&
                    typeof item ===
                      "object"
                  ) {
                    const media =
                      item as Record<
                        string,
                        unknown
                      >;

                    const value =
                      media.url ??
                      media.image_url ??
                      media.imageUrl;

                    return typeof value ===
                      "string"
                      ? value.trim()
                      : null;
                  }

                  return null;
                },
              )
              .filter(
                (
                  value,
                ): value is string =>
                  Boolean(value),
              ),
          ),
        );

      const rawVideoUrl =
        product?.video_url ??
        product?.videoUrl ??
        null;

      const videoUrl =
        typeof rawVideoUrl ===
        "string"
          ? rawVideoUrl.trim()
          : null;

      console.log(
        "[ProductsEdit] product:",
        product,
      );

      console.log(
        "[ProductsEdit] gallery:",
        product?.gallery,
      );

      console.log(
        "[ProductsEdit] image_url:",
        product?.image_url,
      );

      console.log(
        "[ProductsEdit] existingGallery:",
        galleryUrls,
      );

      console.log(
        "[ProductsEdit] FINAL existingGallery:",
        galleryUrls,
      );

      console.log(
        "[ProductsEdit] FINAL videoUrl:",
        videoUrl,
      );

      setExistingGallery(
        galleryUrls,
      );

      setExistingVideoUrl(
        videoUrl,
      );

      setForm(
        normalizeProductToForm(
          result,
        ),
      );
    } catch (err) {
      console.error(
        "LOAD PRODUCT ERROR:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat produk",
      );
    } finally {
      setLoading((prev) => ({
        ...prev,
        product: false,
      }));
    }
  }, [
    apiEndpoint,
    productId,
    tenantId,
    unitUuid,
  ]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  /**
   * Generic field updater.
   */
  const updateField =
    useCallback(
      <
        K extends keyof ProductCreateForm
      >(
        field: K,
        value: ProductCreateForm[K],
      ) => {
        setForm((previous) => ({
          ...previous,
          [field]: value,
        }));
      },
      [],
    );

  /**
   * Category change.
   */
  const setCategory =
    useCallback(
      (categoryId: string) => {
        setForm((previous) => ({
          ...previous,
          categoryId,
          productTypeId: "",
        }));
      },
      [],
    );

  /**
   * Product type.
   */
  const setProductType =
    useCallback(
      (productTypeId: string) => {
        setForm((previous) => ({
          ...previous,
          productTypeId,
        }));
      },
      [],
    );

  /**
   * Simple / Variant mode.
   */
  const setProductMode =
    useCallback(
      (useVariant: boolean) => {
        setForm((previous) => ({
          ...previous,

          useVariant,

          ...(useVariant
            ? {
                useMultiUnit:
                  false,

                useFlashSale:
                  false,

                multiUnits: [],
                discountPrice: "",
                discountStartAt: "",
                discountEndAt: "",
              }
            : {}),
        }));
      },
      [],
    );

  /**
   * Base unit.
   */
  const setBaseUnit =
    useCallback(
      (
        unitId:
          | string
          | undefined,
      ) => {
        setForm((previous) => {
          if (
            !previous.useMultiUnit
          ) {
            return {
              ...previous,
              baseUnit: unitId,
            };
          }

          return {
            ...previous,

            baseUnit: unitId,

            multiUnits:
              previous.multiUnits.map(
                (
                  row,
                  index,
                ) =>
                  index === 0
                    ? {
                        ...row,
                        unit_id:
                          String(
                            unitId ??
                              "",
                          ),
                      }
                    : row,
              ),
          };
        });
      },
      [],
    );

  /**
   * Multi-unit.
   */
  const setMultiUnitEnabled =
    useCallback(
      (enabled: boolean) => {
        setForm((previous) => {
          if (!enabled) {
            return {
              ...previous,

              useMultiUnit:
                false,

              multiUnits: [],
            };
          }

          if (!previous.baseUnit) {
            return {
              ...previous,

              useMultiUnit:
                true,

              multiUnits: [],
            };
          }

          const existingBaseRow =
            previous.multiUnits.find(
              (row) =>
                row.is_base,
            );

          return {
            ...previous,

            useMultiUnit:
              true,

            multiUnits: [
              existingBaseRow ?? {
                temp_id:
                  "base-row",

                unit_id:
                  previous.baseUnit,

                conversion: 1,

                sku:
                  previous.sku ||
                  "",

                barcode:
                  previous.barcode ||
                  "",

                cost_price:
                  previous.costPrice ||
                  "",

                price:
                  previous.price ||
                  "",

                is_base: true,
              },

              ...previous.multiUnits.filter(
                (row) =>
                  !row.is_base,
              ),
            ],
          };
        });
      },
      [],
    );

  /**
   * Add alternative unit.
   */
  const addMultiUnitRow =
    useCallback(() => {
      setForm((previous) => ({
        ...previous,

        multiUnits: [
          ...previous.multiUnits,

          {
            temp_id:
              crypto.randomUUID(),

            unit_id: "",

            conversion: "",

            sku: "",

            barcode: "",

            cost_price: "",

            price: "",

            is_base: false,
          },
        ],
      }));
    }, []);

  /**
   * Update multi-unit row.
   */
  const updateMultiUnitRow =
    useCallback(
      (
        id: string,
        field:
          keyof ProductEditForm["multiUnits"][number],
        value:
          ProductEditForm["multiUnits"][number][keyof ProductEditForm["multiUnits"][number]],
      ) => {
        setForm((previous) => ({
          ...previous,

          multiUnits:
            previous.multiUnits.map(
              (row) =>
                row.temp_id === id
                  ? {
                      ...row,
                      [field]:
                        value,
                    }
                  : row,
            ),
        }));
      },
      [],
    );

  /**
   * Remove alternative unit.
   */
  const removeMultiUnitRow =
    useCallback(
      (id: string) => {
        setForm((previous) => ({
          ...previous,

          multiUnits:
            previous.multiUnits.filter(
              (row) =>
                row.temp_id !== id,
            ),
        }));
      },
      [],
    );

  /**
   * Remove existing gallery image
   * dari UI Edit.
   */
  const removeExistingGallery =
    useCallback(
      (imageUrl: string) => {
        setExistingGallery(
          (previous) =>
            previous.filter(
              (image) =>
                image !== imageUrl,
            ),
        );
      },
      [],
    );

  /**
   * Remove existing video dari UI.
   *
   * URL langsung dihapus dari state sehingga
   * payload berikutnya akan mengirim null.
   */
  const removeExistingVideo =
    useCallback(() => {
      setExistingVideoUrl(
        null,
      );

      setForm((previous) => ({
        ...previous,

        existingVideoUrl:
          null,

        video_url:
          null,
      }));
    }, []);

  /**
   * Set video baru.
   *
   * Ketika video baru dipilih, video lama
   * tetap disimpan sebagai existingVideoUrl
   * sampai upload berhasil.
   */
  const setVideo =
    useCallback(
      (video: File | null) => {
        setForm((previous) => ({
          ...previous,
          video,
        }));
      },
      [],
    );

  const resetForm =
    useCallback(() => {
      setForm(
        createEmptyProductForm(),
      );

      setExistingGallery([]);
      setExistingVideoUrl(null);
      setError(null);
    }, []);

  return {
    form,

    setForm,

    updateField,

    setCategory,
    setProductType,
    setProductMode,

    setBaseUnit,

    setMultiUnitEnabled,
    addMultiUnitRow,
    updateMultiUnitRow,
    removeMultiUnitRow,

    existingGallery,
    setExistingGallery,
    removeExistingGallery,

    existingVideoUrl,
    setExistingVideoUrl,
    setVideo,
    removeExistingVideo,

    loading,
    error,

    loadProduct,
    resetForm,
  };
}

