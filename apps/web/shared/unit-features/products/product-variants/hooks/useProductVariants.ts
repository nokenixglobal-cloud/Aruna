//======================================================
// apps/web/shared/unit-features/products/product-variants/hooks/useProductVariants.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  getProductVariants,
  getProductUnits,
  saveProductVariants,
} from "../services/productVariants.service";

import type {
  Product,
  ProductVariant,
  ProductVariantAttributes,
  ProductVariantUnit,
  ProductVariantsProps,
} from "../types/productVariants.types";

import type {
  ProductUnit,
  SelectOption,
} from "../../products-create/types/productCreate.types";

import {
  buildVariantsPayload,
  createEmptyUnit,
  createEmptyVariant,
  getVariantStats,
  normalizeVariants,
} from "../utils/productVariants.utils";

/* ======================================================
   RETURN TYPE
====================================================== */

export interface UseProductVariantsReturn {
  /* Product */
  product: Product | null;

  /* Product Units */
  productUnits: ProductUnit[];
  warehouseOptions: SelectOption[];
  showcaseOptions: SelectOption[];
 /* Variants */
  variants: ProductVariant[];
  nextVariantNumber: number;
  stats: ReturnType<typeof getVariantStats>;

  /* State */
  loading: boolean;
  saving: boolean;

  /* Variant actions */
  setVariantField: (
    index: number,
    key: keyof ProductVariant,
    value: unknown
  ) => void;

  setVariantAttribute: (
    index: number,
    key: string,
    value: string
  ) => void;

  addVariant: () => void;
  removeVariant: (index: number) => void;

  /* Additional units */
  addUnit: (
    variantIndex: number
  ) => void;

  removeUnit: (
    variantIndex: number,
    unitIndex: number
  ) => void;

  setUnitField: (
    variantIndex: number,
    unitIndex: number,
    key: keyof ProductVariantUnit,
    value: unknown
  ) => void;

  /* Save */
  handleSave: () => Promise<void>;

  /* Navigation */
  goBack: () => void;
}

/* ======================================================
   HOOK
====================================================== */

export function useProductVariants({
  mode,
  tenantId,
  unitUuid,
  productId,
  variantId,
  isCreate,
  basePath,
  apiEndpoint,
}: ProductVariantsProps): UseProductVariantsReturn {
  const router = useRouter();

  /* ====================================================
     STATE
  ==================================================== */

  const [product, setProduct] = useState<Product | null>(null);
  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<SelectOption[]>([]);
  const [showcaseOptions, setShowcaseOptions] = useState<SelectOption[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([createEmptyVariant(),]);
  const [nextVariantNumber, setNextVariantNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* ====================================================
    LOAD PRODUCT + UNITS
  ==================================================== */

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);

      try {
        const apiBaseUrl = apiEndpoint.replace(
          /\/products\/?$/,
          ""
        );

        const warehouseParams = new URLSearchParams();

        if (mode === "TENANT" && tenantId) {
          warehouseParams.set(
            "tenantId",
            tenantId
          );
        }

        if (mode === "UNIT" && unitUuid) {
          warehouseParams.set(
            "unitUuid",
            unitUuid
          );
        }

        const [
          productData,
          unitsData,
          warehousesData,
          showcasesData,
        ] = await Promise.all([
          getProductVariants({
            apiEndpoint,
            productId,
            mode,
            tenantId,
            unitUuid,
            signal: controller.signal,
          }),

          getProductUnits({
            apiBaseUrl,
            mode,
            tenantId,
            unitUuid,
            signal: controller.signal,
          }),

          fetch(
            `${apiBaseUrl}/warehouses?${warehouseParams.toString()}`,
            {
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ).then(async (response) => {
            if (!response.ok) {
              throw new Error(
                `Failed to load warehouses: ${response.status}`
              );
            }

            const json =
              await response.json();

            const data =
              Array.isArray(json?.data)
                ? json.data
                : Array.isArray(json)
                ? json
                : [];

            return data
              .map((warehouse: any) => {
                const value =
                  warehouse.warehouse_id ??
                  warehouse.warehouse_uuid ??
                  warehouse.uuid ??
                  warehouse.id;

                const label =
                  warehouse.warehouse_name ??
                  warehouse.name;

                if (
                  value === undefined ||
                  value === null ||
                  label === undefined ||
                  label === null
                ) {
                  return null;
                }

                return {
                  value: String(value),
                  label: String(label),
                };
              })
              .filter(
                (
                  option: SelectOption | null
                ): option is SelectOption =>
                  option !== null
              );
          }),
          fetch(
            `${apiBaseUrl}/showcases?${warehouseParams.toString()}`,
            {
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ).then(async (response) => {
            if (!response.ok) {
              throw new Error(
                `Failed to load showcases: ${response.status}`
              );
            }

            const json =
              await response.json();

            const data =
              Array.isArray(json?.data)
                ? json.data
                : Array.isArray(json)
                ? json
                : [];

            return data
              .map((showcase: any) => {
                const value =
                  showcase.id;

                const label =
                  showcase.name;

                if (
                  value === undefined ||
                  value === null ||
                  label === undefined ||
                  label === null
                ) {
                  return null;
                }

                return {
                  value: String(value),
                  label: String(label),
                };
              })
              .filter(
                (
                  option: SelectOption | null
                ): option is SelectOption =>
                  option !== null
              );
          }),          
        ]);

        if (controller.signal.aborted) {
          return;
        }

        setProduct(productData);

        const normalizedVariants =
          normalizeVariants(
            productData.variants,
            productData.base_unit_id
              ? String(
                  productData.base_unit_id
                )
              : undefined
          );

        const existingVariantCount =
          (productData.variants || []).filter(
            (variant) =>
              Boolean(variant.id)
          ).length;

        setNextVariantNumber(
          existingVariantCount + 1
        );

        if (isCreate) {
          setVariants([
            {
              ...createEmptyVariant(),
              name:
                productData.name || "",
            },
          ]);
        } else if (variantId) {
          const selectedVariant =
            normalizedVariants.find(
              (variant) =>
                variant.id === variantId
            );

          setVariants(
            selectedVariant
              ? [selectedVariant]
              : [
                  {
                    ...createEmptyVariant(),
                    name:
                      productData.name || "",
                  },
                ]
          );
        } else {
          setVariants(
            normalizedVariants
          );
        }

        setProductUnits(unitsData);
        setWarehouseOptions(
          warehousesData
        );
        setShowcaseOptions(
          showcasesData
        );        
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        console.error(
          "Failed to load product variants:",
          error
        );

        setProduct(null);
        setProductUnits([]);
        setWarehouseOptions([]);
        setShowcaseOptions([]);
        setVariants([
          createEmptyVariant(),
        ]);
      } finally {
        if (
          !controller.signal.aborted
        ) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      controller.abort();
    };
  }, [
    apiEndpoint,
    productId,
    mode,
    tenantId,
    unitUuid,
    variantId,
    isCreate,
  ]);

  /* ====================================================
     STATS
  ==================================================== */

  const stats = useMemo(
    () =>
      getVariantStats(
        variants
      ),
    [variants]
  );

  /* ====================================================
     VARIANT FIELD
  ==================================================== */

  const setVariantField =
    useCallback(
      (
        index: number,
        key: keyof ProductVariant,
        value: unknown
      ) => {
        setVariants(
          (previous) =>
            previous.map(
              (
                variant,
                variantIndex
              ) => {
                if (
                  variantIndex !==
                  index
                ) {
                  return variant;
                }

                /* ========================================
                   CONVERSION ENABLED
                   Create first unit immediately.
                ======================================== */

                if (
                  key ===
                    "useConversion" &&
                  value === true
                ) {
                  const units =
                    variant.units ||
                    [];

                  return {
                    ...variant,
                    useConversion:
                      true,
                    units:
                      units.length > 0
                        ? units
                        : [
                            createEmptyUnit(),
                          ],
                  };
                }

                /* ========================================
                   CONVERSION DISABLED
                   Remove all additional units.
                ======================================== */

                if (
                  key ===
                    "useConversion" &&
                  value === false
                ) {
                  return {
                    ...variant,
                    useConversion:
                      false,
                    units: [],
                  };
                }

                return {
                  ...variant,
                  [key]: value,
                };
              }
            )
        );
      },
      []
    );

  /* ====================================================
     ATTRIBUTE
  ==================================================== */

  const setVariantAttribute =
    useCallback(
      (
        index: number,
        key: string,
        value: string
      ) => {
        setVariants(
          (previous) =>
            previous.map(
              (
                variant,
                variantIndex
              ) => {
                if (
                  variantIndex !==
                  index
                ) {
                  return variant;
                }

                const attributes:
                  ProductVariantAttributes =
                  {
                    ...(variant.attributes ||
                      {}),
                    [key]: value,
                  };

                return {
                  ...variant,
                  attributes,
                };
              }
            )
        );
      },
      []
    );

  /* ====================================================
     ADD VARIANT
  ==================================================== */
  const addVariant = useCallback(() => {
    setVariants((previous) => [
      ...previous,
      {
        ...createEmptyVariant(),
        name: product?.name || "",
      },
    ]);
  }, [product]);
  /* ====================================================
     REMOVE VARIANT
  ==================================================== */

  const removeVariant =
    useCallback(
      (index: number) => {
        setVariants(
          (previous) => {
            if (
              previous.length <=
              1
            ) {
              return previous;
            }

            return previous.filter(
              (
                _,
                variantIndex
              ) =>
                variantIndex !==
                index
            );
          }
        );
      },
      []
    );

  /* ====================================================
     ADD ADDITIONAL UNIT
  ==================================================== */

  const addUnit =
    useCallback(
      (variantIndex: number) => {
        setVariants(
          (previous) =>
            previous.map(
              (
                variant,
                index
              ) => {
                if (
                  index !==
                  variantIndex
                ) {
                  return variant;
                }

                return {
                  ...variant,

                  /*
                   * Menambahkan konversi
                   * berarti konversi aktif.
                   */
                  useConversion:
                    true,

                  units: [
                    ...(variant.units ||
                      []),
                    createEmptyUnit(),
                  ],
                };
              }
            )
        );
      },
      []
    );

  /* ====================================================
     REMOVE ADDITIONAL UNIT
  ==================================================== */

  const removeUnit =
    useCallback(
      (
        variantIndex: number,
        unitIndex: number
      ) => {
        setVariants(
          (previous) =>
            previous.map(
              (
                variant,
                index
              ) => {
                if (
                  index !==
                  variantIndex
                ) {
                  return variant;
                }

                const units =
                  variant.units ||
                  [];

                /*
                 * Minimal satu card harus
                 * tetap ada selama konversi
                 * masih aktif.
                 *
                 * Untuk menghilangkan seluruh
                 * konversi, gunakan checkbox.
                 */
                if (
                  units.length <=
                  1
                ) {
                  return variant;
                }

                return {
                  ...variant,

                  units:
                    units.filter(
                      (
                        _,
                        currentIndex
                      ) =>
                        currentIndex !==
                        unitIndex
                    ),
                };
              }
            )
        );
      },
      []
    );

  /* ====================================================
     UNIT FIELD
  ==================================================== */

  const setUnitField =
    useCallback(
      (
        variantIndex: number,
        unitIndex: number,
        key: keyof ProductVariantUnit,
        value: unknown
      ) => {
        setVariants(
          (previous) =>
            previous.map(
              (
                variant,
                currentVariantIndex
              ) => {
                if (
                  currentVariantIndex !==
                  variantIndex
                ) {
                  return variant;
                }

                const units =
                  variant.units ||
                  [];

                return {
                  ...variant,

                  units:
                    units.map(
                      (
                        unit,
                        currentUnitIndex
                      ) =>
                        currentUnitIndex ===
                        unitIndex
                          ? {
                              ...unit,
                              [key]:
                                value,
                            }
                          : unit
                    ),
                };
              }
            )
        );
      },
      []
    );

/* ====================================================
   SAVE
==================================================== */

const handleSave =
  useCallback(
    async () => {
      if (saving) {
        return;
      }

      setSaving(true);

      try {
        const payload =
          buildVariantsPayload(
            variants
          );

          await saveProductVariants({
            apiEndpoint,
            productId,
            mode,
            tenantId,
            unitUuid,
            payload,
          });

        router.push(
          `${basePath}/products`
        );
      } catch (error) {
        console.error(
          "Failed to save product variants:",
          error
        );

        const message =
          error instanceof Error
            ? error.message
            : "Gagal menyimpan variant.";

        alert(message);
      } finally {
        setSaving(false);
      }
    },
    [
      apiEndpoint,
      basePath,
      mode,
      productId,
      router,
      saving,
      tenantId,
      unitUuid,
      variants,
    ]
  );
  /* ====================================================
     NAVIGATION
  ==================================================== */

  const goBack =
    useCallback(() => {
      if (!saving) {
        router.back();
      }
    }, [
      router,
      saving,
    ]);

  /* ====================================================
     RETURN
  ==================================================== */

  return {
    product,
    productUnits,
    warehouseOptions,
    showcaseOptions,
    variants,
    nextVariantNumber,
    stats,

    loading,
    saving,

    setVariantField,
    setVariantAttribute,

    addVariant,
    removeVariant,

    addUnit,
    removeUnit,
    setUnitField,

    handleSave,
    goBack,
  };
}

export default useProductVariants;

