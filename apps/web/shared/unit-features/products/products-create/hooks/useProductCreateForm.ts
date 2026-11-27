// ===================================================
// apps/web/shared/unit-features/products/products-create/hooks/useProductCreateForm.ts
// ===================================================

"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import type {
  ProductCreateForm,
  ProductCreateProgress,
  ProductMultiUnitRow,
} from "../types/productCreate.types";

function createInitialProductForm(): ProductCreateForm {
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

    // Media
    gallery: [],
    video: null,

    shortDescription: "",
    description: "",

    loading: false,
  };
}

type UseProductCreateFormReturn = {
  form: ProductCreateForm;

  completedFields: ProductCreateProgress;

  updateField: <
    K extends keyof ProductCreateForm
  >(
    field: K,
    value: ProductCreateForm[K]
  ) => void;

  setCategory: (
    categoryId: string
  ) => void;

  setProductType: (
    productTypeId: string
  ) => void;

  setProductMode: (
    useVariant: boolean
  ) => void;

  setBaseUnit: (
    unitId: string | undefined
  ) => void;

  setMultiUnitEnabled: (
    enabled: boolean
  ) => void;

  addMultiUnitRow: () => void;

  updateMultiUnitRow: (
    id: string,
    field: keyof ProductMultiUnitRow,
    value: ProductMultiUnitRow[keyof ProductMultiUnitRow]
  ) => void;

  removeMultiUnitRow: (
    id: string
  ) => void;

  resetForm: () => void;
};

export function useProductCreateForm(): UseProductCreateFormReturn {
  const [
    form,
    setForm,
  ] = useState<ProductCreateForm>(
    createInitialProductForm
  );

  /**
   * Generic form updater.
   *
   * Termasuk:
   * - gallery
   * - video
   * - barcode
   * - field lainnya
   */
  const updateField = useCallback(
    <
      K extends keyof ProductCreateForm
    >(
      field: K,
      value: ProductCreateForm[K]
    ) => {
      setForm((previous) => ({
        ...previous,
        [field]: value,
      }));
    },
    []
  );

  /**
   * Category changes must also reset product type.
   */
  const setCategory = useCallback(
    (categoryId: string) => {
      setForm((previous) => ({
        ...previous,
        categoryId,
        productTypeId: "",
      }));
    },
    []
  );

  const setProductType =
    useCallback(
      (productTypeId: string) => {
        setForm((previous) => ({
          ...previous,
          productTypeId,
        }));
      },
      []
    );

  /**
   * Switch between Simple Product and Variant Product.
   *
   * When switching to Variant:
   * - Multi-unit is disabled.
   * - Existing multi-unit rows are cleared.
   *
   * Media is intentionally preserved.
   */
  const setProductMode =
    useCallback(
      (useVariant: boolean) => {
        setForm((previous) => ({
          ...previous,

          useVariant,

          ...(useVariant
            ? {
                useMultiUnit: false,
                multiUnits: [],
                useFlashSale: false,
                discountPrice: "",
                discountStartAt: "",
                discountEndAt: "",
              }
            : {}),
        }));
      },
      []
    );

  /**
   * Change the base unit.
   *
   * If multi-unit mode is already enabled,
   * update the base row as well.
   */
// ======================================================
// CHANGE BASE UNIT
// ======================================================

const setBaseUnit = useCallback(
  (
    unitId:
      | string
      | undefined
  ) => {
    setForm((previous) => {
      /*
       * Multi unit belum aktif.
       * Cukup simpan satuan dasar.
       */
      if (!previous.useMultiUnit) {
        return {
          ...previous,
          baseUnit: unitId,
        };
      }

      /*
       * Multi unit aktif.
       *
       * Pastikan base row selalu ada
       * dan selalu berada di posisi pertama.
       */
      const existingConversionRows =
        previous.multiUnits.filter(
          (row) =>
            row.is_base !== true
        );

      return {
        ...previous,

        baseUnit: unitId,

        multiUnits: [
          {
            temp_id: "base-row",

            unit_id:
              String(
                unitId ?? ""
              ),

            conversion: 1,

            barcode:
              previous.barcode || "",

            cost_price:
              previous.costPrice || "",

            price:
              previous.price || "",

            is_base: true,
          },

          ...existingConversionRows,
        ],
      };
    });
  },
  []
);

// ======================================================
// ENABLE / DISABLE MULTI UNIT
// ======================================================

const setMultiUnitEnabled =
  useCallback(
    (enabled: boolean) => {
      setForm((previous) => {
        /*
         * Disable multi unit.
         */
        if (!enabled) {
          return {
            ...previous,

            useMultiUnit: false,

            multiUnits: [],
          };
        }

        /*
         * Belum ada satuan dasar.
         *
         * Checkbox tetap boleh aktif,
         * tetapi conversion form belum dibuat
         * sampai satuan dasar dipilih.
         */
          if (!previous.baseUnit) {
            return {
              ...previous,

              useMultiUnit: true,

              multiUnits: [
                {
                  temp_id:
                    crypto.randomUUID(),

                  unit_id: "",

                  conversion: "",

                  barcode: "",

                  cost_price: "",

                  price: "",

                  is_base: false,
                },
              ],
            };
          }

        /*
         * Multi unit langsung membuat:
         *
         * 1. Base row
         * 2. Conversion row pertama
         */
        return {
          ...previous,

          useMultiUnit: true,

          multiUnits: [
            // =========================================
            // SATUAN DASAR
            // =========================================
            {
              temp_id: "base-row",

              unit_id:
                previous.baseUnit,

              conversion: 1,

              barcode:
                previous.barcode || "",

              cost_price:
                previous.costPrice || "",

              price:
                previous.price || "",

              is_base: true,
            },

            // =========================================
            // SATUAN ALTERNATIF #1
            // =========================================
            {
              temp_id:
                crypto.randomUUID(),

              unit_id: "",

              conversion: "",

              barcode: "",

              cost_price: "",

              price: "",

              is_base: false,
            },
          ],
        };
      });
    },
    []
  );

// ======================================================
// ADD NEW ALTERNATIVE UNIT
// ======================================================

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

          barcode: "",

          cost_price: "",

          price: "",

          is_base: false,
        },
      ],
    }));
  }, []);
  /**
   * Update a specific multi-unit row.
   */
  const updateMultiUnitRow =
    useCallback(
      (
        id: string,
        field: keyof ProductMultiUnitRow,
        value: ProductMultiUnitRow[keyof ProductMultiUnitRow]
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
                  : row
            ),
        }));
      },
      []
    );

  /**
   * Remove an alternative multi-unit row.
   */
  const removeMultiUnitRow =
    useCallback(
      (id: string) => {
        setForm((previous) => ({
          ...previous,

          multiUnits:
            previous.multiUnits.filter(
              (row) =>
                row.temp_id !== id
            ),
        }));
      },
      []
    );

  /**
   * Calculate the basic product completion progress.
   *
   * 1. Category
   * 2. Product type
   * 3. Product name
   * 4. Base unit OR variant mode
   * 5. Variant mode OR warehouse
   *
   * Media is intentionally not included
   * because gallery and video are optional.
   */
  const completedFields =
    useMemo<ProductCreateProgress>(
      () => {
        const total = 5;

        let completed = 0;

        if (form.categoryId) {
          completed++;
        }

        if (form.productTypeId) {
          completed++;
        }

        if (form.name.trim()) {
          completed++;
        }

        if (
          form.baseUnit ||
          form.useVariant
        ) {
          completed++;
        }

        if (
          form.useVariant ||
          form.warehouseId
        ) {
          completed++;
        }

        return {
          completed,
          total,

          percentage: Math.round(
            (completed / total) *
              100
          ),
        };
      },
      [
        form.categoryId,
        form.productTypeId,
        form.name,
        form.baseUnit,
        form.useVariant,
        form.warehouseId,
      ]
    );

  /**
   * Reset the entire form to its initial state.
   *
   * This also clears:
   * - gallery
   * - video
   */
  const resetForm =
    useCallback(() => {
      setForm(
        createInitialProductForm()
      );
    }, []);

  return {
    form,

    completedFields,

    updateField,

    setCategory,

    setProductType,

    setProductMode,

    setBaseUnit,

    setMultiUnitEnabled,

    addMultiUnitRow,

    updateMultiUnitRow,

    removeMultiUnitRow,

    resetForm,
  };
}

