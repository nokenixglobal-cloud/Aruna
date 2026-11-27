//======================================================
// apps/web/app/admin/master/bidang-usaha/hooks/useBusinessFields.ts
//======================================================

"use client";

import {

  useCallback,

  useEffect,

  useState,

} from "react";

import type {

  BusinessFieldType,

  BusinessFieldFormData,

} from "../types/business-field.types";

import {

  getBusinessFields,

  createBusinessField,

  updateBusinessField,

  deleteBusinessField,

  toggleBusinessField,

} from "../services/businessField.service";

import {

  buildFormFromBusinessField,

  buildCreateBusinessFieldPayload,

  buildUpdateBusinessFieldPayload,

} from "../utils/business-field.mapper";

/* =====================================================
   DEFAULT FORM
===================================================== */

const DEFAULT_FORM:
Readonly<BusinessFieldFormData> = {

  kode: "",

  nama: "",

  keterangan: "",

  icon: "",

  sort_order: 0,

  is_active: true,

};

/* =====================================================
   HOOK
===================================================== */

export default function useBusinessFields() {

  /* =====================================================
     STATE
  ===================================================== */

  const [

    loading,

    setLoading,

  ] = useState(false);

  const [

    items,

    setItems,

  ] = useState<
    BusinessFieldType[]
  >([]);

  const [

    form,

    setForm,

  ] = useState<
    BusinessFieldFormData
  >(DEFAULT_FORM);

  const [

    editData,

    setEditData,

  ] = useState<
    BusinessFieldType | null
  >(null);

  const [

    openForm,

    setOpenForm,

  ] = useState(false);

  /* =====================================================
     LOAD
  ===================================================== */

  const load =
    useCallback(
      async () => {

        try {

          setLoading(true);

          const data =
            await getBusinessFields();

          setItems(data);

        } finally {

          setLoading(false);

        }

      },
      [],
    );

  useEffect(() => {

    void load();

  }, [load]);

  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField =
    useCallback(

      <
        K extends keyof BusinessFieldFormData
      >(

        field: K,

        value: BusinessFieldFormData[K],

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
    useCallback(() => {

      setForm(DEFAULT_FORM);

      setEditData(null);

    }, []);

  /* =====================================================
     CREATE
  ===================================================== */

  const openCreate =
    useCallback(() => {

      resetForm();

      setOpenForm(true);

    }, [resetForm]);

  /* =====================================================
     EDIT
  ===================================================== */

  const openEdit =
    useCallback(

      (
        item:
        BusinessFieldType,
      ) => {

        setEditData(item);

        setForm(

          buildFormFromBusinessField(
            item,
          ),

        );

        setOpenForm(true);

      },

      [],

    );

  /* =====================================================
     CLOSE
  ===================================================== */

  const closeForm =
    useCallback(() => {

      resetForm();

      setOpenForm(false);

    }, [resetForm]);

  /* =====================================================
     SUBMIT
  ===================================================== */

  const submit = useCallback(async () => {
    if (editData) {
      await updateBusinessField(editData.id, buildUpdateBusinessFieldPayload(form));
    } else {
      await createBusinessField(buildCreateBusinessFieldPayload(form));
    }

    closeForm();
    await load().catch(console.error);
  }, [editData, form, closeForm, load]);

  /* =====================================================
     DELETE
  ===================================================== */

  const remove =
    useCallback(

      async (
        id: string,
      ) => {

        await deleteBusinessField(id);

        await load().catch(console.error);

      },

      [load],

    );

  /* =====================================================
     TOGGLE
  ===================================================== */

  const toggle =
    useCallback(

      async (

        id: string,

        active: boolean,

      ) => {

        await toggleBusinessField(

          id,

          {

            is_active: active,

          },

        );

        await load().catch(console.error);

      },

      [load],

    );

  /* =====================================================
     RETURN
  ===================================================== */

  return {

    loading,

    items,

    form,

    editData,

    openForm,

    load,

    updateField,

    openCreate,

    openEdit,

    closeForm,

    submit,

    remove,

    toggle,

  };

}