//======================================================
// apps/web/app/admin/master/pricing/hooks/usePricing.ts
//======================================================

"use client";

import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import type {
  BusinessFieldType,
  PricingRecord,
  PricingRowType,
  PricingFormData,
} from "../types/pricing.types";

import {
  getPricing,
  createPricing,
  updatePricing,
  deletePricing,
} from "../services/pricing.service";

import {
  buildPricingRows,
  buildCreatePayload,
} from "../utils/pricing.mapper";

/* =====================================================
   DEFAULT FORM
===================================================== */

const DEFAULT_FORM:
Readonly<PricingFormData> = {
  bidangUsahaId: "",
  hargaTahunan: 0,
  hargaBulanan: 0,
};

/* =====================================================
   HOOK
===================================================== */

export default function usePricing(
  bidangUsaha: BusinessFieldType[],
) {

  /* =====================================================
     STATE
  ===================================================== */

  const [loading, setLoading] = useState(false);
  const [pricing, setPricing] = useState<PricingRecord[]>([]);
  const [form, setForm] = useState<PricingFormData>(DEFAULT_FORM);
  const [selectedRow, setSelectedRow] = useState<PricingRowType | null>(null);
  const [openForm, setOpenForm] = useState(false);

  /* =====================================================
     LOAD
  ===================================================== */

  const load =
    useCallback(
      async () => {
        try {
          setLoading(true);
          const data = await getPricing();
          setPricing(data);

        } finally {
          setLoading(false);
        }
      },
      [],
    );

  useEffect(() => {
    void load();
  }, [
    load,
  ]);

  /* =====================================================
     TABLE
  ===================================================== */

  const rows =
    useMemo(
      () =>
        buildPricingRows(
          bidangUsaha,
          pricing,
        ),
      [
        bidangUsaha,
        pricing,
      ],
    );

  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof
        PricingFormData
      >(
        field: K,
        value:
        PricingFormData[K],
      ) => {
        setForm(
          (prev) => ({
            ...prev,
            [field]:
              value,
          }),
        );
      },
      [],
    );

  /* =====================================================
     RESET
  ===================================================== */

  const resetForm = useCallback(() => {
      setForm(
        DEFAULT_FORM,
      );
      setSelectedRow(
        null,
      );
    }, []);
  /* =====================================================
     OPEN CREATE
  ===================================================== */

  const openCreate =
    useCallback(() => {
      resetForm();
      setOpenForm(
        true,
      );
    }, [
      resetForm,
    ]);

  /* =====================================================
     OPEN EDIT
  ===================================================== */

  const openEdit =
    useCallback(
      (
        row:
        PricingRowType,
      ) => {
        setSelectedRow(
          row,
        );
        setForm({
          bidangUsahaId: 
            row.bidangUsahaId,
          hargaTahunan:
            row.hargaTahunan ??
            0,
          hargaBulanan:
            row.hargaBulanan ??
            0,
        });
        setOpenForm(
          true,
        );
      },
      [],
    );

  /* =====================================================
     CLOSE
  ===================================================== */

  const closeForm =
    useCallback(() => {
      resetForm();
      setOpenForm(
        false,
      );
    }, [
      resetForm,
    ]);

  /* =====================================================
     AVAILABLE BIDANG USAHA
  ===================================================== */

  const availableBidang =
    useMemo(() => {
      return bidangUsaha.filter(
        (item) => {
          if (
            !item.is_active
          ) {
            return false;
          }
          if (
            selectedRow &&
            item.id ===
            selectedRow.bidangUsahaId
          ) {
            return true;
          }

          return !rows.some(
            (row) =>
              row.bidangUsahaId ===
              item.id,
          );
        },
      );
    }, [
      bidangUsaha,
      rows,
      selectedRow,
    ]);

  /* =====================================================
     SUBMIT
  ===================================================== */

  const submit =
    useCallback(
      async () => {
        try {
          setLoading(
            true,
          );

          /* ===============================
             TAHUNAN
          =============================== */

          if (
            form.hargaTahunan >
            0
          ) {
            if (
              selectedRow?.yearlyId
            ) {
              await updatePricing(
                selectedRow.yearlyId,
                {
                  price:
                    form.hargaTahunan,
                },
              );
            } else {
              await createPricing(
                buildCreatePayload(
                  form.bidangUsahaId,
                  "YEARLY",
                  form.hargaTahunan,
                ),
              );
            }
          }

          /* ===============================
             BULANAN
          =============================== */

          if (
            form.hargaBulanan >
            0
          ) {
            if (
              selectedRow?.monthlyId
            ) {
              await updatePricing(
                selectedRow.monthlyId,
                {
                  price:
                    form.hargaBulanan,
                },
              );
            } else {
              await createPricing(
                buildCreatePayload(
                  form.bidangUsahaId,
                  "MONTHLY",
                  form.hargaBulanan,
                ),
              );
            }
          }
          closeForm();
          await load();
        } finally {
          setLoading(
            false,
          );
        }
      },

      [
        form,
        selectedRow,
        closeForm,
        load,
      ],
    );

  /* =====================================================
     DELETE
  ===================================================== */

  const remove =
    useCallback(
      async (
        row:
        PricingRowType,
      ) => {
        if (
          row.yearlyId
        ) {
          await deletePricing(
            row.yearlyId,
          );
        }
        if (
          row.monthlyId
        ) {
          await deletePricing(
            row.monthlyId,
          );
        }
        await load();
      },
      [
        load,
      ],
    );

    /* =====================================================
     RETURN
  ===================================================== */

  return {
    loading,
    rows,
    pricing,
    form,
    openForm,
    availableBidang,
    selectedRow,
    load,
    updateField,
    openCreate,
    openEdit,
    closeForm,
    submit,
    remove,
  };
}        