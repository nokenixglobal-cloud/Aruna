//======================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/hooks/useTaxTypes.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  TaxType,
  TaxTypeActionTarget,
  TaxTypeFormData,
  TaxTypeMode,
} from "../types/tax-types.types";

import {
  DEFAULT_TAX_TYPE_FORM,
} from "../utils/tax-types.constants";

import {
  getTaxTypes,
  createTaxType,
  updateTaxType,
  deleteTaxType,
  toggleTaxType,
} from "../services/tax-types.service";


/* =====================================================
   HOOK
===================================================== */

export default function useTaxTypes(mode: TaxTypeMode = "COMPANY") {

  /* ===================================================
     DATA
  =================================================== */

  const [
    taxTypes,
    setTaxTypes,
  ] = useState<TaxType[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);


  /* ===================================================
     FORM
  =================================================== */

  const [
    form,
    setForm,
  ] = useState<TaxTypeFormData>(
    DEFAULT_TAX_TYPE_FORM,
  );

  const [
    openForm,
    setOpenForm,
  ] = useState(false);

  const [
    editingId,
    setEditingId,
  ] = useState<string | null>(
    null,
  );


  /* ===================================================
     ACTION CONFIRMATION
  =================================================== */

  const [
    openActionModal,
    setOpenActionModal,
  ] = useState(false);

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    actionTarget,
    setActionTarget,
  ] =
    useState<TaxTypeActionTarget | null>(
      null,
    );


  /* ===================================================
     LOAD TAX TYPES
  =================================================== */

  const load = useCallback(
    async () => {
      try {
        setLoading(true);

        const data =
          await getTaxTypes(mode);

        setTaxTypes(data);

      } catch (error) {
        console.error(
          "LOAD TAX TYPES FAILED",
          error,
        );
      } finally {
        setLoading(false);
      }
    },
    [mode],
  );


  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(() => {
    void load();
  }, [
    load,
  ]);


  /* ===================================================
     FORM FIELD
  =================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof TaxTypeFormData
      >(
        field: K,
        value: TaxTypeFormData[K],
      ) => {
        setForm(
          (previous) => ({
            ...previous,
            [field]: value,
          }),
        );
      },
      [],
    );


  /* ===================================================
     RESET FORM
  =================================================== */

  const resetForm =
    useCallback(
      () => {
        setForm({
          ...DEFAULT_TAX_TYPE_FORM,
        });

        setEditingId(null);
      },
      [],
    );


  /* ===================================================
     OPEN CREATE
  =================================================== */

  const openCreate =
    useCallback(
      (
        category?: TaxTypeFormData["category"],
      ) => {
        setForm({
          ...DEFAULT_TAX_TYPE_FORM,

          ...(category
            ? { category }
            : {}),
        });

        setEditingId(null);
        setOpenForm(true);
      },
      [],
    );


  /* ===================================================
     OPEN EDIT
  =================================================== */

  const openEdit =
    useCallback(
      (
        taxType: TaxType,
      ) => {
        setForm({
          code:
            taxType.code,

          category:
            taxType.category,

          type:
            taxType.type,

          /*
           * Form menggunakan string supaya
           * input seperti "11." atau "1.5"
           * dapat diketik dengan nyaman.
           */
          rate:
            taxType.rate !== null &&
            taxType.rate !== undefined
              ? String(taxType.rate)
              : "",

          name:
            taxType.name,

          description:
            taxType.description ??
            "",

          is_active:
            taxType.isActive,
        });

        setEditingId(
          taxType.id,
        );

        setOpenForm(true);
      },
      [],
    );


  /* ===================================================
     CLOSE FORM
  =================================================== */

  const closeForm =
    useCallback(
      () => {
        setOpenForm(false);
        resetForm();
      },
      [
        resetForm,
      ],
    );


  /* ===================================================
     TOGGLE
  =================================================== */

  const toggleTax =
    useCallback(
      (
        id: string,
        nextStatus: boolean,
      ) => {
        setActionTarget({
          id,
          action: "toggle",
          nextStatus,
        });

        setPassword("");
        setOpenActionModal(true);
      },
      [],
    );


  /* ===================================================
     DELETE
  =================================================== */

  const deleteTax =
    useCallback(
      (
        id: string,
      ) => {
        setActionTarget({
          id,
          action: "delete",
        });

        setPassword("");
        setOpenActionModal(true);
      },
      [],
    );


  /* ===================================================
     CLOSE ACTION MODAL
  =================================================== */

  const closeActionModal =
    useCallback(
      () => {
        setOpenActionModal(false);
        setPassword("");
        setActionTarget(null);
      },
      [],
    );


  /* ===================================================
     RATE VALIDATION
  =================================================== */

  const normalizedRate =
    form.rate.trim();

  const parsedRate =
    normalizedRate === ""
      ? NaN
      : Number(
          normalizedRate,
        );

  const isValidRate =
    normalizedRate !== "" &&
    Number.isFinite(
      parsedRate,
    ) &&
    parsedRate >= 0 &&
    /^\d+(\.\d{1,4})?$/.test(
      normalizedRate,
    );

  const isValidForm =
    Boolean(form.category) &&
    Boolean(form.code.trim()) &&
    Boolean(form.type.trim()) &&
    Boolean(form.name.trim()) &&
    isValidRate;


  /* ===================================================
     SAVE FORM AFTER CONFIRMATION
  =================================================== */

  const performFormSave =
    useCallback(
      async () => {
        if (!isValidForm) throw new Error("Lengkapi data jenis pajak dengan benar.");
        const rate = Number(form.rate.trim());
        const payload = {
          code: form.code.trim(),
          category: form.category,
          type: form.type.trim(),
          rate,
          name: form.name.trim(),
          description: form.description.trim(),
          is_active: form.is_active,
        };

        if (editingId) await updateTaxType(editingId, payload, mode);
        else await createTaxType(payload, mode);

        closeForm();
      },
      [
        form,
        editingId,
        mode,
        closeForm,
        isValidForm,
      ],
    );


  /* ===================================================
     REQUEST FORM SUBMISSION
  =================================================== */

  const submit = useCallback(() => {
    if (!isValidForm) return;
    setActionTarget({
      id: editingId ?? "",
      action: editingId ? "update" : "create",
    });
    setPassword("");
    setOpenActionModal(true);
  }, [editingId, isValidForm]);


  /* ===================================================
     CONFIRM ALL MUTATING ACTIONS
  =================================================== */

  const confirmAction = useCallback(async () => {
    if (!actionTarget) return;

    const isFormSave = actionTarget.action === "create" || actionTarget.action === "update";
    if (!isFormSave && mode === "COMPANY" && !password.trim()) return;

    try {
      setSaving(true);

      if (isFormSave) {
        await performFormSave();
      } else if (actionTarget.action === "delete") {
        await deleteTaxType(actionTarget.id, password.trim(), mode);
      } else {
        await toggleTaxType(actionTarget.id, Boolean(actionTarget.nextStatus), password.trim(), mode);
      }

      closeActionModal();
      await load();
    } catch (error) {
      console.error("TAX TYPE ACTION FAILED", error);
      throw error;
    } finally {
      setSaving(false);
    }
  }, [actionTarget, mode, password, performFormSave, closeActionModal, load]);


  /* ===================================================
     RETURN
  =================================================== */

  return {

    /* DATA */

    taxTypes,

    loading,

    saving,


    /* FORM */

    form,

    openForm,

    editingId,

    openCreate,

    openEdit,

    closeForm,

    updateField,

    submit,

    isValidRate,

    isValidForm,


    /* ACTION */

    openActionModal,

    closeActionModal,

    actionTarget,

    password,

    setPassword,

    confirmAction,


    /* ACTION SHORTCUTS */

    toggleTax,

    deleteTax,


    /* DATA */

    load,
  };
}
