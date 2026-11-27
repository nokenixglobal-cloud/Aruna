//==========================================================================
// apps\web\shared\base-features\expense-categories\hooks\useExpenseCategories.ts
//==========================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  ExpenseCategory,
  ExpenseCategoryActionTarget,
  ExpenseCategoryFormData,
  ExpenseTypeFormData,
  ExpenseCategoriesMode,
  UseExpenseCategoriesOptions,
} from "../types/expense-categories.types";

import {
  DEFAULT_EXPENSE_CATEGORY_FORM,
  DEFAULT_EXPENSE_TYPE_FORM,
} from "../utils/expense-categories.constants";

import {
  getExpenseCategories,
  getExpenseCategoryDefaultStatus,
  useDefaultExpenseCategories,
  createExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
  toggleExpenseCategory,
  createExpenseType,
  updateExpenseType,
  deleteExpenseType,
  toggleExpenseType,
} from "../services/expense-categories.service";


/* =====================================================
   HOOK
===================================================== */

export default function useExpenseCategories(
  options: UseExpenseCategoriesOptions = {},
) {

  const mode:
    ExpenseCategoriesMode =
    options.mode ??
    "COMPANY";


  /* ===================================================
     DATA
  =================================================== */

  const [
    categories,
    setCategories,
  ] = useState<ExpenseCategory[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);


  /* ===================================================
     DEFAULT DATA STATUS
  =================================================== */

  const [
    defaultLoading,
    setDefaultLoading,
  ] = useState(false);

  const [
    defaultAvailable,
    setDefaultAvailable,
  ] = useState(false);

  const [
    availableDefaultCategories,
    setAvailableDefaultCategories,
  ] = useState(0);


  /* ===================================================
     CATEGORY FORM
  =================================================== */

  const [
    categoryForm,
    setCategoryForm,
  ] =
    useState<ExpenseCategoryFormData>(
      DEFAULT_EXPENSE_CATEGORY_FORM,
    );

  const [
    selectedCategory,
    setSelectedCategory,
  ] =
    useState<ExpenseCategory | null>(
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
    useState<ExpenseTypeFormData>(
      DEFAULT_EXPENSE_TYPE_FORM,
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
    useState<ExpenseCategoryActionTarget | null>(
      null,
    );


  /* ===================================================
     LOAD DEFAULT STATUS
  =================================================== */

  const loadDefaultStatus =
    useCallback(
      async () => {

        /*
         * Default hanya berlaku
         * pada level COMPANY.
         */

        if (
          mode !== "COMPANY"
        ) {

          setDefaultAvailable(
            false,
          );

          setAvailableDefaultCategories(
            0,
          );

          return;

        }

        try {

          setDefaultLoading(
            true,
          );

          const status =
            await getExpenseCategoryDefaultStatus();

          setDefaultAvailable(
            status.available,
          );

          setAvailableDefaultCategories(
            status.availableCategories,
          );

        } catch (error) {

          console.error(
            "LOAD EXPENSE DEFAULT STATUS FAILED",
            error,
          );

          setDefaultAvailable(
            false,
          );

          setAvailableDefaultCategories(
            0,
          );

        } finally {

          setDefaultLoading(
            false,
          );

        }

      },
      [mode],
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
            await getExpenseCategories(
              mode,
            );

          setCategories(
            data,
          );

        } catch (error) {

          console.error(
            "LOAD EXPENSE CATEGORIES FAILED",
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

  useEffect(
    () => {

      void load();

      if (
        mode === "COMPANY"
      ) {

        void loadDefaultStatus();

      }

    },
    [
      load,
      loadDefaultStatus,
      mode,
    ],
  );


  /* ===================================================
     USE DEFAULT DATA
  =================================================== */

  const useDefaultData =
    useCallback(
      async () => {

        if (
          mode !== "COMPANY"
        ) {
          return;
        }

        try {

          setDefaultLoading(
            true,
          );

          const result =
            await useDefaultExpenseCategories();

          /*
           * Refresh daftar kategori
           * setelah default berhasil digunakan.
           */

          await load();

          /*
           * Backend mengembalikan
           * status terbaru.
           */

          setDefaultAvailable(
            result.available,
          );

          setAvailableDefaultCategories(
            result.availableCategories,
          );

          return result;

        } catch (error) {

          console.error(
            "USE DEFAULT EXPENSE CATEGORIES FAILED",
            error,
          );

          throw error;

        } finally {

          setDefaultLoading(
            false,
          );

        }

      },
      [
        mode,
        load,
      ],
    );


  /* ===================================================
     DEFAULT STATUS
  =================================================== */

  /*
   * Jika masih ada default yang tersedia,
   * tombol tetap tampil.
   *
   * Jika seluruh default sudah digunakan,
   * tombol tidak tampil.
   */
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
        K extends keyof ExpenseCategoryFormData
      >(
        field: K,
        value:
          ExpenseCategoryFormData[K],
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
        K extends keyof ExpenseTypeFormData
      >(
        field: K,
        value:
          ExpenseTypeFormData[K],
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
          DEFAULT_EXPENSE_CATEGORY_FORM,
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
          DEFAULT_EXPENSE_TYPE_FORM,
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
          ExpenseCategory,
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

          ...DEFAULT_EXPENSE_TYPE_FORM,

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

              await deleteExpenseCategory(
                actionTarget.id,
                mode,
              );

            } else {

              await toggleExpenseCategory(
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

              await deleteExpenseType(
                actionTarget.id,
                mode,
              );

            } else {

              await toggleExpenseType(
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

          if (
            mode === "COMPANY"
          ) {

            await loadDefaultStatus();

          }

        } catch (error) {

          console.error(
            "EXPENSE CATEGORY ACTION FAILED",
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
        loadDefaultStatus,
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

            await updateExpenseCategory(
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

            await createExpenseCategory(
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

          if (
            mode === "COMPANY"
          ) {

            await loadDefaultStatus();

          }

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
        loadDefaultStatus,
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

            await updateExpenseType(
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

            await createExpenseType(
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

          if (
            mode === "COMPANY"
          ) {

            await loadDefaultStatus();

          }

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
        loadDefaultStatus,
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


    /* DEFAULT DATA */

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
