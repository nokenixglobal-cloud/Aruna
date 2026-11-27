//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-create\hooks\useAssembledProductCreate.ts
//===============================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import useDashboard from "@/app/dashboard/_core/useDashboard";

import type {
  AssembledProductCreateContext,
  AssembledProductCreateProps,
  CostType,
  MaterialRow,
  ProductType,
  ProductUnit,
} from "../types/assembledProductCreate.types";

import {
  calculateMaterialSubtotal,
  calcCost,
  createMaterialRow,
  getValidMaterialCount,
  validateCreateAssembledProduct,
} from "../utils/assembledProductCreate.utils";

import {
  createAssembledProduct,
  getAssembledProductStockUrl,
  loadAssembledProductMasters,
  uploadAssembledProductImages,
} from "../services/assembledProductCreate.service";

/* ============================================================
   HOOK
============================================================ */

export default function useAssembledProductCreate({
  mode = "UNIT",
  entityId,
  companyId,
  showBackButton = false,
  onBack,
}: AssembledProductCreateProps) {
  const router = useRouter();

  const { user } = useDashboard();

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  /* ============================================================
     CONTEXT
  ============================================================ */

  const resolvedEntityId =
    entityId ??
    (mode === "TENANT"
      ? user?.tenant_id
      : undefined);

  const context =
    useMemo<AssembledProductCreateContext>(
      () => ({
        mode,

        entityId:
          resolvedEntityId ?? "",

        companyId,
      }),
      [
        mode,
        resolvedEntityId,
        companyId,
      ],
    );

  /* ============================================================
     OWNERSHIP
  ============================================================ */

  const ownership =
    useMemo(
      () => ({
        tenant_id:
          mode === "TENANT"
            ? resolvedEntityId ?? null
            : null,

        unit_uuid:
          mode === "UNIT"
            ? resolvedEntityId ?? null
            : null,
      }),
      [
        mode,
        resolvedEntityId,
      ],
    );

  /* ============================================================
     STOCK
  ============================================================ */

  const stockFetchUrl =
    useMemo(
      () =>
        getAssembledProductStockUrl({
          apiBaseUrl: API,
          context,
        }),
      [
        API,
        context,
      ],
    );

  /* ============================================================
     MASTER
  ============================================================ */

  const [
    categoriesMaster,
    setCategoriesMaster,
  ] = useState<
    {
      id: string;
      name: string;
      code?: string | null;
      description?: string | null;
      icon?: string | null;
    }[]
  >([]);

  const [
    typesMaster,
    setTypesMaster,
  ] = useState<ProductType[]>([]);

  const [
    productUnits,
    setProductUnits,
  ] = useState<ProductUnit[]>([]);

  const [brands, setBrands] = useState<{ value: string; label: string }[]>([]);

  const [
    masterLoading,
    setMasterLoading,
  ] = useState(true);

  /* ============================================================
     BASIC
  ============================================================ */

  const [
    categoryId,
    setCategoryId,
  ] = useState("");

  const [
    productTypeId,
    setProductTypeId,
  ] = useState("");

  const [brandId, setBrandId] = useState("");

  const [
    name,
    setName,
  ] = useState("");

  const [
    productionType,
    setProductionType,
  ] = useState("custom");

  const [
    baseUnit,
    setBaseUnit,
  ] = useState<string | undefined>(
    undefined,
  );

  const [
    shortDescription,
    setShortDescription,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    gallery,
    setGallery,
  ] = useState<File[]>([]);

  /* ============================================================
     MATERIAL
  ============================================================ */

  const [
    materials,
    setMaterials,
  ] = useState<MaterialRow[]>([
    createMaterialRow(),
  ]);

  const [
    materialItems,
    setMaterialItems,
  ] = useState<any[]>([]);

  /* ============================================================
     COST
  ============================================================ */

  const [
    overheadValue,
    setOverheadValue,
  ] = useState(0);

  const [
    overheadType,
    setOverheadType,
  ] = useState<CostType>("amount");

  const [
    laborValue,
    setLaborValue,
  ] = useState(0);

  const [
    laborType,
    setLaborType,
  ] = useState<CostType>("amount");

  const [
    profitValue,
    setProfitValue,
  ] = useState(0);

  const [
    profitType,
    setProfitType,
  ] = useState<CostType>("amount");

  /* ============================================================
     UI STATE
  ============================================================ */

  const [
    loading,
    setLoading,
  ] = useState(false);

  /* ============================================================
     MASTER LOAD
  ============================================================ */

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!resolvedEntityId) {
        setCategoriesMaster([]);
        setTypesMaster([]);
        setProductUnits([]);
        setBrands([]);
        setMasterLoading(false);
        return;
      }

      try {
        setMasterLoading(true);

        const result =
          await loadAssembledProductMasters({
            apiBaseUrl: API,
            context,
          });

        if (!mounted) {
          return;
        }

        setCategoriesMaster(
          result.categoriesMaster,
        );

        setTypesMaster(
          result.typesMaster,
        );

        setProductUnits(
          result.productUnits,
        );
        setBrands(result.brandsMaster);
      } catch (error) {
        console.error(
          "LOAD MASTER ERROR:",
          error,
        );

        if (!mounted) {
          return;
        }

        setCategoriesMaster([]);
        setTypesMaster([]);
        setProductUnits([]);
        setBrands([]);
      } finally {
        if (mounted) {
          setMasterLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [
    API,
    context,
    resolvedEntityId,
  ]);

  /* ============================================================
     MATERIAL ITEMS
  ============================================================ */

  useEffect(() => {
    let mounted = true;

    const loadMaterialItems =
      async () => {
        if (!resolvedEntityId) {
          setMaterialItems([]);
          return;
        }

        try {
          const url =
            getAssembledProductStockUrl({
              apiBaseUrl: API,
              context,
            });

          if (!url) {
            setMaterialItems([]);
            return;
          }

          const response =
            await fetch(
              url,
              {
                credentials: "include",
                cache: "no-store",
              },
            );

          if (!response.ok) {
            throw new Error(
              "Gagal mengambil daftar produk bahan.",
            );
          }

          const result =
            await response.json();

          const products =
            Array.isArray(
              result?.data,
            )
              ? result.data
              : Array.isArray(
                    result,
                  )
                ? result
                : [];

          const flattened: any[] =
            [];

          for (const product of products) {
            const variants =
              Array.isArray(
                product.variants,
              )
                ? product.variants
                : [];

            /* ==========================================
             * PRODUCT TANPA VARIANT
             * ========================================== */

            if (
              variants.length === 0
            ) {
              flattened.push({
                id: String(
                  product.id,
                ),

                name:
                  product.name,

                product_id:
                  product.id,

                weight: Number(product.weight ?? 0),

                variant_id:
                  null,

                units:
                  Array.isArray(
                    product.units,
                  )
                    ? product.units
                    : [],

                unit_name:
                  product.units?.find(
                    (unit: any) =>
                      unit.is_base ===
                      true,
                  )?.name ??
                  product.base_unit?.name ??
                  product.unit_name ??
                  "",

                price: Number(
                  product.units?.find(
                    (unit: any) =>
                      unit.is_base ===
                      true,
                  )?.price ??
                    product.price ??
                    product.cost_price ??
                    0,
                ),

                type:
                  "PRODUCT",
              });

              continue;
            }

            /* ==========================================
             * PRODUCT DENGAN VARIANT
             *
             * Tampilkan variant saja.
             * ========================================== */

            for (const variant of variants) {
              flattened.push({
                id: String(
                  variant.id,
                ),

                name:
                  variant.name ??
                  variant.variant_name ??
                  variant.code ??
                  "Variant",

                product_id:
                  product.id,

                weight: Number(product.weight ?? 0),

                variant_id:
                  variant.id,

                units:
                  Array.isArray(
                    variant.units,
                  )
                    ? variant.units
                    : [],

                unit_name:
                  variant.units?.find(
                    (unit: any) =>
                      unit.is_base ===
                      true,
                  )?.name ??
                  variant.base_unit?.name ??
                  variant.unit_name ??
                  product.base_unit?.name ??
                  product.unit_name ??
                  "",

                price: Number(
                  variant.units?.find(
                    (unit: any) =>
                      unit.is_base ===
                      true,
                  )?.price ??
                    variant.price ??
                    variant.cost_price ??
                    0,
                ),

                type:
                  "VARIANT",
              });
            }
          }

          if (mounted) {
            setMaterialItems(
              flattened,
            );
          }
        } catch (error) {
          console.error(
            "LOAD MATERIAL ITEMS ERROR:",
            error,
          );

          if (mounted) {
            setMaterialItems([]);
          }
        }
      };

    void loadMaterialItems();

    return () => {
      mounted = false;
    };
  }, [
    API,
    context,
    resolvedEntityId,
  ]);

  /* ============================================================
     OPTIONS
  ============================================================ */

  const categories =
    useMemo(
      () =>
        categoriesMaster.map(
          (category) => ({
            value:
              category.id,

            label:
              category.name,
          }),
        ),
      [categoriesMaster],
    );

  const productTypes =
    useMemo(
      () =>
        typesMaster
          .filter(
            (type) =>
              String(
                type.product_category_configuration_id,
              ) ===
              String(
                categoryId,
              ),
          )
          .map(
            (type) => ({
              value:
                type.id,

              label:
                type.name,
            }),
          ),
      [
        typesMaster,
        categoryId,
      ],
    );

  /* ============================================================
     MATERIAL
  ============================================================ */

  const addMaterial =
    () => {
      setMaterials(
        (previous) => [
          ...previous,
          createMaterialRow(),
        ],
      );
    };

  const removeMaterial =
    (
      index: number,
    ) => {
      setMaterials(
        (previous) =>
          previous.filter(
            (
              _,
              itemIndex,
            ) =>
              itemIndex !==
              index,
          ),
      );
    };

  const updateMaterial =
    (
      index: number,
      data: Partial<MaterialRow>,
    ) => {
      setMaterials(
        (previous) =>
          previous.map(
            (
              row,
              itemIndex,
            ) =>
              itemIndex === index
                ? {
                    ...row,
                    ...data,
                  }
                : row,
          ),
      );
    };

  const materialSubtotal =
    useMemo(
      () =>
        calculateMaterialSubtotal(
          materials,
        ),
      [materials],
    );

  const validMaterialCount =
    useMemo(
      () =>
        getValidMaterialCount(
          materials,
        ),
      [materials],
    );

  /* ============================================================
     COST
  ============================================================ */

  const overheadCost =
    calcCost(
      materialSubtotal,
      overheadValue,
      overheadType,
    );

  const laborCost =
    calcCost(
      materialSubtotal,
      laborValue,
      laborType,
    );

  const profitCost =
    calcCost(
      materialSubtotal,
      profitValue,
      profitType,
    );

  const totalPrice =
    materialSubtotal +
    overheadCost +
    laborCost +
    profitCost;

  /* ============================================================
     SUBMIT
  ============================================================ */

  const handleSubmit =
    async () => {
      const validationError =
        validateCreateAssembledProduct({
          name,
          productTypeId,
        });

      if (validationError) {
        alert(
          validationError,
        );

        return;
      }

      if (!resolvedEntityId) {
        alert(
          mode === "TENANT"
            ? "Tenant aktif belum tersedia."
            : "Unit usaha aktif belum tersedia.",
        );

        return;
      }

      setLoading(true);

      try {
        /* ==========================================
         * MATERIAL PAYLOAD
         * ========================================== */

        const materialPayload =
          materials
            .filter(
              (
                material,
              ): material is MaterialRow & {
                product_id: string;
              } =>
                Boolean(
                  material.product_id &&
                    String(
                      material.product_id,
                    ).trim() !== "",
                ),
            )
            .map(
              (material) => ({
                product_id:
                  material.product_id,

                variant_id:
                  material.variant_id ??
                  undefined,

                quantity:
                  Number(
                    material.coefficient ??
                      0,
                  ),

                cost_per_unit:
                  Number(
                    material.unit_price ??
                      0,
                  ),

                unit_name:
                  material.unit_name ??
                  null,
              }),
            );

        /* ==========================================
         * COSTING PAYLOAD
         * ========================================== */

        const costingPayload = {
          overhead_value:
            Number(
              overheadCost,
            ),

          overhead_type:
            overheadType,

          labor_value:
            Number(
              laborCost,
            ),

          labor_type:
            laborType,

          profit_value:
            Number(
              profitCost,
            ),

          profit_type:
            profitType,

          total_cost:
            Number(
              totalPrice,
            ),

          margin_percent:
            Number(
              totalPrice > 0
                ? (profitCost /
                    totalPrice) *
                    100
                : 0,
            ),

          estimated_price:
            Number(
              totalPrice,
            ),
        };

        /* ==========================================
         * MAIN PAYLOAD
         * ========================================== */

        const payload = {
          product_category_id:
            categoryId ||
            null,

          product_type_id:
            productTypeId,

          brand_id:
            brandId || null,

          name:
            name.trim(),

          production_type:
            productionType,

          product_unit_id:
            baseUnit ??
            null,

          ...(mode ===
          "TENANT"
            ? {
                tenant_id:
                  ownership.tenant_id,
              }
            : {
                unit_uuid:
                  ownership.unit_uuid,
              }),

          short_description:
            shortDescription.trim() ||
            null,

          description:
            description.trim() ||
            null,

          materials:
            materialPayload,

          costing:
            costingPayload,
        };

        /* ==========================================
         * CREATE MAIN PRODUCT
         * ========================================== */

        const result =
          await createAssembledProduct({
            apiBaseUrl: API,
            payload,
          });

        const assembledId =
          result.data?.id ??
          result.id;

        if (!assembledId) {
          throw new Error(
            "ID produk rakitan tidak ditemukan.",
          );
        }

        /* ==========================================
         * GALLERY
         *
         * Semua file dikirim dalam SATU request.
         * Backend akan mengganti gallery lama
         * dengan seluruh file baru.
         * ========================================== */

        if (
          gallery.length > 0
        ) {
          await uploadAssembledProductImages(
            {
              apiBaseUrl:
                API,

              assembledProductId:
                assembledId,

              files:
                gallery,
            },
          );
        }

        /* ==========================================
         * SUCCESS
         * ========================================== */

        router.back();
      } catch (error) {
        console.error(
          "SAVE ASSEMBLED PRODUCT ERROR:",
          error,
        );

        alert(
          error instanceof Error
            ? error.message
            : "Gagal menyimpan produk rakitan.",
        );
      } finally {
        setLoading(false);
      }
    };

  /* ============================================================
     NAVIGATION
  ============================================================ */

  const handleBack =
    () => {
      if (onBack) {
        onBack();
        return;
      }

      router.back();
    };

  /* ============================================================
     RETURN
  ============================================================ */

  return {
    /* context */

    context,

    mode,

    entityId:
      resolvedEntityId,

    tenantId:
      ownership.tenant_id ??
      undefined,

    unitUuid:
      ownership.unit_uuid ??
      undefined,

    companyId,

    /* navigation */

    showBackButton,

    onBack:
      handleBack,

    router,

    /* master */

    categories,
    brands,

    productTypes,

    productUnits,

    masterLoading,

    /* basic */

    categoryId,

    productTypeId,
    brandId,

    name,

    productionType,

    baseUnit,

    shortDescription,

    description,

    gallery,

    setCategoryId:
      (value: string) => {
        setCategoryId(
          value,
        );

        setProductTypeId(
          "",
        );
      },

    setProductTypeId,
    setBrandId,

    setName,

    setProductionType,

    setBaseUnit,

    setShortDescription,

    setDescription,

    setGallery,

    /* material */

    materials,

    materialItems,

    materialSubtotal,

    validMaterialCount,

    stockFetchUrl,

    addMaterial,

    removeMaterial,

    updateMaterial,

    /* cost */

    overheadValue,

    overheadType,

    laborValue,

    laborType,

    profitValue,

    profitType,

    setOverheadValue,

    setOverheadType,

    setLaborValue,

    setLaborType,

    setProfitValue,

    setProfitType,

    totalPrice,

    /* submit */

    loading,

    handleSubmit,
  };
}

