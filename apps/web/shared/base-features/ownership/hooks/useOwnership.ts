//======================================================
// apps\web\shared\base-features\ownership\hooks\useOwnership.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  CompanyOwner,
  CooperativeOwner,
  OwnershipFormData,
  OwnershipMode,
} from "../types/ownership.types";

import {
  getCompanyOwners,
  getCooperativeOwners,
  createCompanyOwner,
  deleteCompanyOwner,
  deleteCooperativeOwner,
} from "../services/ownership.service";

/* =====================================================
   DEFAULT FORM
===================================================== */

const DEFAULT_FORM:
  OwnershipFormData = {

  name: "",

  identityNumber: "",

  birthPlace: "",

  birthDate: "",

  address: "",

  npwp: "",

};

/* =====================================================
   HOOK
===================================================== */

export default function useOwnership(
  mode: OwnershipMode,
  companyUuid?: string | null,
) {

  const [
    data,
    setData,
  ] = useState<
    Array<
      CompanyOwner |
      CooperativeOwner
    >
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    formOpen,
    setFormOpen,
  ] = useState(false);

  const [
    deleteLoading,
    setDeleteLoading,
  ] = useState(false);

  const [
    targetId,
    setTargetId,
  ] = useState<string | null>(
    null,
  );

  const [
    form,
    setForm,
  ] = useState<OwnershipFormData>(
    DEFAULT_FORM,
  );

  /* =====================================================
     LOAD
  ===================================================== */

  const load =
    useCallback(
      async () => {

        if (
          mode === "company" &&
          !companyUuid
        ) {
          setData([]);
          setLoading(false);
          return;
        }

        setLoading(true);

        try {

          if (
            mode === "company"
          ) {

            const rows =
              await getCompanyOwners(
                companyUuid!,
              );

            setData(rows);

          } else {

            const rows =
              await getCooperativeOwners();

            setData(rows);
          }

        } catch (error) {

          console.error(
            "Gagal mengambil data ownership:",
            error,
          );

          setData([]);

        } finally {

          setLoading(false);

        }

      },
      [
        mode,
        companyUuid,
      ],
    );

  /* =====================================================
     INITIAL LOAD
  ===================================================== */

  useEffect(() => {

    void load();

  }, [
    load,
  ]);

  /* =====================================================
     FORM FIELD
  ===================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof OwnershipFormData
      >(
        field: K,
        value: OwnershipFormData[K],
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
     OPEN CREATE
  ===================================================== */

  const openCreate =
    useCallback(() => {

      setForm(
        DEFAULT_FORM,
      );

      setFormOpen(
        true,
      );

    }, []);

  /* =====================================================
     CLOSE FORM
  ===================================================== */

  const closeForm =
    useCallback(() => {

      if (saving) {
        return;
      }

      setFormOpen(
        false,
      );

      setForm(
        DEFAULT_FORM,
      );

    }, [
      saving,
    ]);

  /* =====================================================
     SAVE
  ===================================================== */

  const submit =
    useCallback(
      async () => {

        console.log("SUBMIT OWNERSHIP", {
          mode,
          companyUuid,
          form,
        });

        if (
          mode !== "company" ||
          !companyUuid
        ) {
          console.error(
            "companyUuid tidak tersedia:",
            companyUuid,
          );
          return;
        }

        if (
          !form.name.trim() ||
          !/^\d{16}$/.test(form.identityNumber) ||
          !form.birthDate ||
          (form.npwp.trim() !== "" && !/^\d{16}$/.test(form.npwp))
        ) {
          console.error(
            "Form belum lengkap:",
            form,
          );
          return;
        }

        setSaving(true);

        try {

          console.log(
            "Mengirim createCompanyOwner...",
          );

          const result =
            await createCompanyOwner(
              companyUuid,
              form,
            );

          console.log(
            "Ownership berhasil dibuat:",
            result,
          );

          setFormOpen(false);

          setForm(DEFAULT_FORM);

          await load();

        } catch (error: any) {

          console.error(
            "Gagal menyimpan ownership:",
            error,
          );

          console.error(
            "Response:",
            error?.response?.data,
          );

        } finally {

          setSaving(false);

        }

      },
      [
        mode,
        companyUuid,
        form,
        load,
      ],
    );

  /* =====================================================
     DELETE
  ===================================================== */

  const openDelete =
    useCallback(
      (id: string) => {

        setTargetId(id);

      },
      [],
    );

  const closeDelete =
    useCallback(() => {

      if (deleteLoading) {
        return;
      }

      setTargetId(
        null,
      );

    }, [
      deleteLoading,
    ]);

  const remove =
    useCallback(
      async () => {

        if (!targetId) {
          return;
        }

        setDeleteLoading(
          true,
        );

        try {

          if (
            mode === "company"
          ) {

            await deleteCompanyOwner(
              targetId,
            );

          } else {

            await deleteCooperativeOwner(
              targetId,
            );

          }

          setTargetId(
            null,
          );

          await load();

        } catch (error) {

          console.error(
            "Gagal menghapus ownership:",
            error,
          );

        } finally {

          setDeleteLoading(
            false,
          );

        }

      },
      [
        targetId,
        mode,
        load,
      ],
    );

  /* =====================================================
     RETURN
  ===================================================== */

  return {

    data,

    loading,

    saving,

    form,

    formOpen,

    targetId,

    deleteLoading,

    updateField,

    openCreate,

    closeForm,

    submit,

    openDelete,

    closeDelete,

    remove,

    reload:
      load,

  };

}
