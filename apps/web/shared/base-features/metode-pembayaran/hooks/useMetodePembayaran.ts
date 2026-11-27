//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\hooks\useMetodePembayaran.ts
//===============================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  MetodePembayaran,
  MetodePembayaranFormData,
  MetodePembayaranMode,
} from "../types/metode-pembayaran.types";

import {
  DEFAULT_FORM,
} from "../utils/metode-pembayaran.constants";

import {
  getMetodePembayaran,
  getMetodePembayaranTypes,
  createMetodePembayaran,
  updateMetodePembayaran,
  deleteMetodePembayaran,
  toggleMetodePembayaran,
} from "../services/metode-pembayaran.service";

/* =====================================================
   TYPES
===================================================== */

export interface CompanyUnitOption {
  unitUuid: string;
  unitName: string;
}

export interface PaymentMethodTypeOption {
  value: string;
  label: string;
}

/* =====================================================
   API
===================================================== */

const API =
  process.env.NEXT_PUBLIC_API_URL ?? "";

/* =====================================================
   HOOK
===================================================== */

export default function useMetodePembayaran(
  mode: MetodePembayaranMode,
) {
  /* =====================================================
     STATE
  ===================================================== */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    items,
    setItems,
  ] = useState<
    MetodePembayaran[]
  >([]);

  const [
    typeOptions,
    setTypeOptions,
  ] = useState<
    PaymentMethodTypeOption[]
  >([]);

  const [
    units,
    setUnits,
  ] = useState<
    CompanyUnitOption[]
  >([]);

  const [
    form,
    setForm,
  ] = useState<
    MetodePembayaranFormData
  >(
    DEFAULT_FORM,
  );

  const [
    selected,
    setSelected,
  ] = useState<
    MetodePembayaran | null
  >(null);

  const [
    openForm,
    setOpenForm,
  ] = useState(false);

  const [
    openModal,
    setOpenModal,
  ] = useState(false);

  const [
    action,
    setAction,
  ] = useState<
    "delete" | "toggle" | null
  >(null);

  /* =====================================================
     AVAILABLE TYPE OPTIONS
  ===================================================== */

  // Semua tipe dari katalog tetap tersedia. Satu tipe bisa dipakai beberapa metode bernama berbeda.
  const availableTypeOptions = typeOptions;

  /* =====================================================
     LOAD UNITS
  ===================================================== */

  const loadUnits =
    useCallback(
      async () => {
        if (
          mode !== "COMPANY"
        ) {
          setUnits([]);
          return;
        }

        const res =
          await fetch(
            `${API}/company-units`,
            {
              credentials:
                "include",

              cache:
                "no-store",
            },
          );

        if (!res.ok) {
          throw new Error(
            await res.text(),
          );
        }

        const json =
          await res.json();

        const list =
          Array.isArray(json)
            ? json
            : json?.data ?? [];

        setUnits(
          list.map(
            (
              item: any,
            ) => ({
              unitUuid:
                String(
                  item.unit_uuid ??
                  item.unitUuid ??
                  item.id ??
                  "",
                ),

              unitName:
                item.unit_name ??
                item.unitName ??
                item.name ??
                "",
            }),
          ),
        );
      },
      [mode],
    );

  /* =====================================================
     LOAD
  ===================================================== */

  const load =
    useCallback(
      async () => {
        try {
          setLoading(true);

          const [
            data,
            types,
          ] = await Promise.all([
            getMetodePembayaran(
              mode,
            ),
            getMetodePembayaranTypes(),
          ]);

          setItems(
            data,
          );

          setTypeOptions(
            types,
          );

          await loadUnits();
        } finally {
          setLoading(false);
        }
      },
      [
        mode,
        loadUnits,
      ],
    );

  useEffect(
    () => {
      void load();
    },
    [load],
  );

  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof MetodePembayaranFormData
      >(
        field: K,
        value:
          MetodePembayaranFormData[K],
      ) => {
        setForm(
          (prev) => ({
            ...prev,
            [field]: value,
          }),
        );
      },
      [],
    );

  /* =====================================================
     RESET
  ===================================================== */

  const resetForm =
    useCallback(
      () => {
        setForm(
          DEFAULT_FORM,
        );

        setSelected(
          null,
        );
      },
      [],
    );

  /* =====================================================
     OPEN CREATE
  ===================================================== */

  const openCreate =
    useCallback(
      () => {
        resetForm();

        setOpenForm(
          true,
        );
      },
      [resetForm],
    );

  /* =====================================================
     OPEN EDIT
  ===================================================== */

  const openEdit =
    useCallback(
      (
        item: MetodePembayaran,
      ) => {
        setSelected(
          item,
        );

        setForm({
          id:
            item.id,

          name:
            item.name,

          type:
            item.type,

          description:
            item.description ??
            "",

          unitUuids:
            mode === "COMPANY"
              ? item.unitUuids ??
                []
              : [],
        });

        setOpenForm(
          true,
        );
      },
      [mode],
    );

  /* =====================================================
     CLOSE FORM
  ===================================================== */

  const closeForm =
    useCallback(
      () => {
        resetForm();

        setOpenForm(
          false,
        );
      },
      [resetForm],
    );

  /* =====================================================
     SUBMIT
  ===================================================== */

  const submit =
    useCallback(
      async () => {
        try {
          setLoading(true);

          if (
            selected
          ) {
            await updateMetodePembayaran(
              mode,
              selected.id,
              form,
            );
          } else {
            await createMetodePembayaran(
              mode,
              form,
            );
          }

          closeForm();

          await load();
        } finally {
          setLoading(false);
        }
      },
      [
        mode,
        selected,
        form,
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
        id: string,
      ) => {
        try {
          setLoading(true);

          await deleteMetodePembayaran(
            mode,
            id,
          );

          setOpenModal(
            false,
          );

          setAction(
            null,
          );

          setSelected(
            null,
          );

          await load();
        } finally {
          setLoading(false);
        }
      },
      [
        mode,
        load,
      ],
    );

  /* =====================================================
     TOGGLE ACTIVE / INACTIVE
  ===================================================== */

  const toggle =
    useCallback(
      async (
        id: string,
        isActive: boolean,
      ) => {
        try {
          setLoading(true);

          await toggleMetodePembayaran(
            mode,
            id,
            isActive,
          );

          setOpenModal(
            false,
          );

          setAction(
            null,
          );

          setSelected(
            null,
          );

          await load();
        } finally {
          setLoading(false);
        }
      },
      [
        mode,
        load,
      ],
    );

  /* =====================================================
     RETURN
  ===================================================== */

  return {
    mode,

    loading,

    items,

    typeOptions,

    availableTypeOptions,

    units,

    form,

    selected,

    openForm,

    openModal,

    action,


    load,

    submit,

    remove,

    toggle,

    openCreate,

    openEdit,

    closeForm,

    resetForm,

    updateField,

    setAction,

    setOpenModal,

    setSelected,

    setOpenForm,
  };
}