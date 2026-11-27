//==========================================================================
// apps\web\shared\base-features\income-categories\hooks\useIncomeCategories.ts
//==========================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  IncomeCategory,
  IncomeCategoryActionTarget,
  IncomeCategoryFormData,
  IncomeTypeFormData,
  IncomeCategoriesMode,
  UseIncomeCategoriesOptions,
} from "../types/income-categories.types";

import {
  DEFAULT_INCOME_CATEGORY_FORM,
  DEFAULT_INCOME_TYPE_FORM,
} from "../utils/income-categories.constants";

import {
  getIncomeCategories,
  getIncomeCategoryDefaultStatus,
  useDefaultIncomeCategories,
  createIncomeCategory,
  updateIncomeCategory,
  deleteIncomeCategory,
  toggleIncomeCategory,
  createIncomeType,
  updateIncomeType,
  deleteIncomeType,
  toggleIncomeType,
} from "../services/income-categories.service";


/* =====================================================
   HOOK
===================================================== */

export default function useIncomeCategories(
  options: UseIncomeCategoriesOptions = {},
) {

  const mode:
    IncomeCategoriesMode =
    options.mode ??
    "COMPANY";


  /* ===================================================
     DATA
  =================================================== */

  const [
    categories,
    setCategories,
  ] = useState<IncomeCategory[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [defaultLoading, setDefaultLoading] = useState(false);
  const [defaultAvailable, setDefaultAvailable] = useState(false);
  const [availableDefaultCategories, setAvailableDefaultCategories] = useState(0);


  /* ===================================================
     CATEGORY FORM
  =================================================== */

  const [
    categoryForm,
    setCategoryForm,
  ] =
    useState<IncomeCategoryFormData>(
      DEFAULT_INCOME_CATEGORY_FORM,
    );

  const [
    selectedCategory,
    setSelectedCategory,
  ] =
    useState<IncomeCategory | null>(
      null,
    );

  const [
    openCategoryForm,
    setOpenCategoryForm,
  ] = useState(false);


  /* ===================================================
     TYPE FORM
  =================================================== */

  const [
    typeForm,
    setTypeForm,
  ] =
    useState<IncomeTypeFormData>(
      DEFAULT_INCOME_TYPE_FORM,
    );

  const [
    selectedTypeId,
    setSelectedTypeId,
  ] =
    useState<string | null>(
      null,
    );

  const [
    openTypeForm,
    setOpenTypeForm,
  ] = useState(false);


  /* ===================================================
     CATEGORY EXPAND
  =================================================== */

  const [
    openCategoryId,
    setOpenCategoryId,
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
    actionTarget,
    setActionTarget,
  ] =
    useState<IncomeCategoryActionTarget | null>(
      null,
    );


  /* ===================================================
     LOAD CATEGORIES
  =================================================== */

  const load =
    useCallback(
      async () => {

        try {

          setLoading(true);

          const data =
            await getIncomeCategories(
              mode,
            );

          setCategories(
            data,
          );

        } catch (error) {

          console.error(
            "LOAD INCOME CATEGORIES FAILED",
            error,
          );

        } finally {

          setLoading(false);

        }

      },
      [mode],
    );

  const loadDefaultStatus = useCallback(async () => {
    if (mode !== "COMPANY") {
      setDefaultAvailable(false);
      setAvailableDefaultCategories(0);
      return;
    }
    try {
      setDefaultLoading(true);
      const status = await getIncomeCategoryDefaultStatus();
      setDefaultAvailable(status.available);
      setAvailableDefaultCategories(status.availableCategories);
    } catch (error) {
      console.error("LOAD INCOME DEFAULT STATUS FAILED", error);
      setDefaultAvailable(false);
      setAvailableDefaultCategories(0);
    } finally {
      setDefaultLoading(false);
    }
  }, [mode]);


  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(
    () => {

      void load();
      if (mode === "COMPANY") void loadDefaultStatus();

    },
    [
      load,
      loadDefaultStatus,
      mode,
    ],
  );

  const useDefaultData = useCallback(async () => {
    if (mode !== "COMPANY") return;
    try {
      setDefaultLoading(true);
      const result = await useDefaultIncomeCategories();
      await load();
      setDefaultAvailable(result.available);
      setAvailableDefaultCategories(result.availableCategories);
      return result;
    } catch (error) {
      console.error("USE DEFAULT INCOME CATEGORIES FAILED", error);
      throw error;
    } finally {
      setDefaultLoading(false);
    }
  }, [mode, load]);

  const allDefaultsUsed =
    mode !== "COMPANY" ||
    !defaultAvailable ||
    availableDefaultCategories <= 0;


  /* ===================================================
     CATEGORY FIELD
  =================================================== */

  const updateCategoryField =
    useCallback(
      <
        K extends keyof IncomeCategoryFormData
      >(
        field: K,
        value:
          IncomeCategoryFormData[K],
      ) => {

        setCategoryForm(
          (
            previous,
          ) => ({
            ...previous,

            [field]:
              value,
          }),
        );

      },
      [],
    );


  /* ===================================================
     TYPE FIELD
  =================================================== */

  const updateTypeField =
    useCallback(
      <
        K extends keyof IncomeTypeFormData
      >(
        field: K,
        value:
          IncomeTypeFormData[K],
      ) => {

        setTypeForm(
          (
            previous,
          ) => ({
            ...previous,

            [field]:
              value,
          }),
        );

      },
      [],
    );


  /* ===================================================
     RESET CATEGORY FORM
  =================================================== */

  const resetCategoryForm =
    useCallback(
      () => {

        setCategoryForm(
          DEFAULT_INCOME_CATEGORY_FORM,
        );

        setSelectedCategory(
          null,
        );

      },
      [],
    );


  /* ===================================================
     RESET TYPE FORM
  =================================================== */

  const resetTypeForm =
    useCallback(
      () => {

        setTypeForm(
          DEFAULT_INCOME_TYPE_FORM,
        );

        setSelectedTypeId(
          null,
        );

      },
      [],
    );


  /* ===================================================
     OPEN CREATE CATEGORY
  =================================================== */

  const openCreateCategory =
    useCallback(
      () => {

        resetCategoryForm();

        setOpenCategoryForm(
          true,
        );

      },
      [
        resetCategoryForm,
      ],
    );


  /* ===================================================
     OPEN EDIT CATEGORY
  =================================================== */

  const openEditCategory =
    useCallback(
      (
        category:
          IncomeCategory,
      ) => {

        setSelectedCategory(
          category,
        );

        setCategoryForm({

          name:
            category.name,

          description:
            category.description ??
            "",

        });

        setOpenCategoryForm(
          true,
        );

      },
      [],
    );


  /* ===================================================
     CLOSE CATEGORY FORM
  =================================================== */

  const closeCategoryForm =
    useCallback(
      () => {

        setOpenCategoryForm(
          false,
        );

        resetCategoryForm();

      },
      [
        resetCategoryForm,
      ],
    );


  /* ===================================================
     OPEN CREATE TYPE
  =================================================== */

  const openCreateType =
    useCallback(
      (
        categoryId:
          string,
      ) => {

        resetTypeForm();

        setTypeForm({

          ...DEFAULT_INCOME_TYPE_FORM,

          categoryId,

        });

        setOpenTypeForm(
          true,
        );

      },
      [
        resetTypeForm,
      ],
    );


  /* ===================================================
     OPEN EDIT TYPE
  =================================================== */

  const openEditType =
    useCallback(
      (
        categoryId:
          string,
        typeId:
          string,
        name:
          string,
        description:
          string,
      ) => {

        setSelectedTypeId(
          typeId,
        );

        setTypeForm({

          categoryId,

          name,

          description,

        });

        setOpenTypeForm(
          true,
        );

      },
      [],
    );


  /* ===================================================
     CLOSE TYPE FORM
  =================================================== */

  const closeTypeForm =
    useCallback(
      () => {

        setOpenTypeForm(
          false,
        );

        resetTypeForm();

      },
      [
        resetTypeForm,
      ],
    );


  /* ===================================================
     TOGGLE CATEGORY
  =================================================== */

  const toggleCategory =
    useCallback(
      (
        categoryId:
          string,
        nextStatus:
          boolean,
      ) => {

        setActionTarget({

          id:
            categoryId,

          entity:
            "kategori",

          action:
            "toggle",

          nextStatus,

        });

        setOpenActionModal(
          true,
        );

      },
      [],
    );


  /* ===================================================
     DELETE CATEGORY
  =================================================== */

  const deleteCategory =
    useCallback(
      (
        categoryId:
          string,
      ) => {

        setActionTarget({

          id:
            categoryId,

          entity:
            "kategori",

          action:
            "delete",

        });

        setOpenActionModal(
          true,
        );

      },
      [],
    );


  /* ===================================================
     TOGGLE TYPE
  =================================================== */

  const toggleType =
    useCallback(
      (
        typeId:
          string,
        nextStatus:
          boolean,
      ) => {

        setActionTarget({

          id:
            typeId,

          entity:
            "jenis",

          action:
            "toggle",

          nextStatus,

        });

        setOpenActionModal(
          true,
        );

      },
      [],
    );


  /* ===================================================
     DELETE TYPE
  =================================================== */

  const deleteType =
    useCallback(
      (
        typeId:
          string,
      ) => {

        setActionTarget({

          id:
            typeId,

          entity:
            "jenis",

          action:
            "delete",

        });

        setOpenActionModal(
          true,
        );

      },
      [],
    );


  /* ===================================================
     CLOSE ACTION MODAL
  =================================================== */

  const closeActionModal =
    useCallback(
      () => {

        setOpenActionModal(
          false,
        );

        setActionTarget(
          null,
        );

      },
      [],
    );


  /* ===================================================
     CONFIRM ACTION
  =================================================== */

  const confirmAction =
    useCallback(
      async () => {

        if (!actionTarget) {
          return;
        }

        try {

          setSaving(true);

          if (
            actionTarget.entity ===
            "kategori"
          ) {

            if (
              actionTarget.action ===
              "delete"
            ) {

              await deleteIncomeCategory(
                actionTarget.id,
                mode,
              );

            } else {

              await toggleIncomeCategory(
                actionTarget.id,
                Boolean(
                  actionTarget.nextStatus,
                ),
                mode,
              );

            }

          } else {

            if (
              actionTarget.action ===
              "delete"
            ) {

              await deleteIncomeType(
                actionTarget.id,
                mode,
              );

            } else {

              await toggleIncomeType(
                actionTarget.id,
                Boolean(
                  actionTarget.nextStatus,
                ),
                mode,
              );

            }

          }

          closeActionModal();

          await load();

        } catch (error) {

          console.error(
            "INCOME CATEGORY ACTION FAILED",
            error,
          );

          throw error;

        } finally {

          setSaving(false);

        }

      },
      [
        actionTarget,
        mode,
        closeActionModal,
        load,
      ],
    );


  /* ===================================================
     SUBMIT CATEGORY
  =================================================== */

  const submitCategory =
    useCallback(
      async () => {

        if (
          !categoryForm.name.trim()
        ) {
          return;
        }

        try {

          setSaving(true);

          if (
            selectedCategory
          ) {

            await updateIncomeCategory(
              selectedCategory.id,
              {
                name:
                  categoryForm.name,

                description:
                  categoryForm.description,
              },
              mode,
            );

          } else {

            await createIncomeCategory(
              {
                name:
                  categoryForm.name,

                description:
                  categoryForm.description,
              },
              mode,
            );

          }

          closeCategoryForm();

          await load();

        } finally {

          setSaving(false);

        }

      },
      [
        categoryForm,
        selectedCategory,
        mode,
        closeCategoryForm,
        load,
      ],
    );


  /* ===================================================
     SUBMIT TYPE
  =================================================== */

  const submitType =
    useCallback(
      async () => {

        if (
          !typeForm.name.trim() ||
          !typeForm.categoryId
        ) {
          return;
        }

        try {

          setSaving(true);

          if (
            selectedTypeId
          ) {

            await updateIncomeType(
              selectedTypeId,
              {
                categoryId:
                  typeForm.categoryId,

                name:
                  typeForm.name,

                description:
                  typeForm.description,
              },
              mode,
            );

          } else {

            await createIncomeType(
              {
                categoryId:
                  typeForm.categoryId,

                name:
                  typeForm.name,

                description:
                  typeForm.description,
              },
              mode,
            );

          }

          closeTypeForm();

          await load();

        } finally {

          setSaving(false);

        }

      },
      [
        typeForm,
        selectedTypeId,
        mode,
        closeTypeForm,
        load,
      ],
    );


  /* ===================================================
     TOGGLE CATEGORY OPEN
  =================================================== */

  const toggleCategoryOpen =
    useCallback(
      (
        categoryId:
          string,
      ) => {

        setOpenCategoryId(
          (
            previous,
          ) =>
            previous ===
            categoryId
              ? null
              : categoryId,
        );

      },
      [],
    );


  /* ===================================================
     RETURN
  =================================================== */

  return {

    /* MODE */

    mode,


    /* DATA */

    categories,

    loading,

    saving,

    defaultLoading,
    defaultAvailable,
    availableDefaultCategories,
    allDefaultsUsed,
    useDefaultData,


    /* CATEGORY FORM */

    categoryForm,

    selectedCategory,

    openCategoryForm,

    openCreateCategory,

    openEditCategory,

    closeCategoryForm,

    updateCategoryField,

    submitCategory,


    /* TYPE FORM */

    typeForm,

    selectedTypeId,

    openTypeForm,

    openCreateType,

    openEditType,

    closeTypeForm,

    updateTypeField,

    submitType,


    /* EXPAND */

    openCategoryId,

    toggleCategoryOpen,


    /* ACTION */

    openActionModal,

    closeActionModal,

    actionTarget,

    confirmAction,


    /* ACTION SHORTCUTS */

    toggleCategory,

    deleteCategory,

    toggleType,

    deleteType,


    /* DATA */

    load,

  };
}
