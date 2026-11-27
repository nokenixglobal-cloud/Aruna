//======================================================
// apps\web\app\admin\master\master-menus\hooks\useMasterMenus.ts
//======================================================

"use client";

import {
  useState,
  useEffect,
  useCallback,
} from "react";

import type {
  MasterMenuType,
  MenuFormData,
  MasterLevelType,
} from "../types/master-menu.types";

import {
  getMasterMenus,
  createMenu,
  updateMenu,
  deleteMenu,
  toggleMenu,
} from "../services/master-menu.service";

import {
  buildFormFromMenu,
  buildCreateMenuPayload,
  buildUpdateMenuPayload,
} from "../utils/menu.mapper";

/* =====================================================
   DEFAULT FORM
===================================================== */

const DEFAULT_FORM:
  Readonly<MenuFormData> = {
  label: "",
  key: "",
  permissionKey: "",
  route: "",
  moduleName: "",
  icon: "",
  description: "",
  orderNumber: 0,
  isVisible: true,
  isActive: true,
};

/* =====================================================
   HOOK
===================================================== */

export default function useMasterMenus() {

  /* =====================================================
     STATE
  ===================================================== */

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    menus,
    setMenus,
  ] = useState<MasterMenuType[]>([]);

  const [
    form,
    setForm,
  ] = useState<MenuFormData>(DEFAULT_FORM);

  const [
    editMenu,
    setEditMenu,
  ] = useState<MasterMenuType | null>(null);

  const [
    activeLevel,
    setActiveLevel,
  ] = useState<MasterLevelType | null>(null);

  const [
    parentMenu,
    setParentMenu,
  ] = useState<MasterMenuType | null>(null);

  const [
    openForm,
    setOpenForm,
  ] = useState<number | null>(null);

  const [
    formMenuId,
    setFormMenuId,
  ] = useState<string | null>(null);

  /* =====================================================
     LOAD
  ===================================================== */

  const loadMenus =
    useCallback(
      async () => {
        try {
          setLoading(true);
          const data =
            await getMasterMenus();
          setMenus(data);
        } finally {
          setLoading(false);
        }
      },
      [],
    );

  useEffect(() => {
    void loadMenus();
  }, [
    loadMenus,
  ]);

  /* =====================================================
     AUTO PERMISSION
  ===================================================== */

  useEffect(() => {
    if (
      !form.key.trim()
    ) {
      setForm(
        prev => ({
          ...prev,
          permissionKey: "",
        }),
      );
      return;
    }

    setForm(
      prev => ({
        ...prev,
        permissionKey:
          form.key
            .trim()
            .toLowerCase()
            .replace(
              /\s+/g,
              "-",
            ),
      }),
    );

  }, [
    form.key,
  ]);

  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField =
    useCallback(
      <
        K extends keyof MenuFormData
      >(
        field: K,
        value: MenuFormData[K],
      ) => {
        setForm(
          prev => ({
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

  const resetForm =
    useCallback(
      () => {
        setForm(DEFAULT_FORM,);
        setEditMenu(null,);
        setActiveLevel(null,);
        setParentMenu(null,);
        setFormMenuId(null,);
      },
      [],
    );

  /* =====================================================
     OPEN CREATE
  ===================================================== */

  const openCreate =
    useCallback(
      (
        level: MasterLevelType,
        parent?: MasterMenuType,
      ) => {
        resetForm();

        setActiveLevel(level);

        setParentMenu(
          parent ?? null,
        );

        setFormMenuId(
          parent?.id ?? null,
        );

        setOpenForm(level.level);
      },
      [resetForm],
    );

  /* =====================================================
     OPEN EDIT
  ===================================================== */

  const openEdit =
    useCallback(
      (
        menu: MasterMenuType,
        level: MasterLevelType,
      ) => {
        setEditMenu(menu,);
        setActiveLevel(level,);
        /*
         * Saat edit, parent tetap
         * mengikuti data menu yang ada.
         */

        setParentMenu(
          menu.parent_id
            ? (
              menus.find(
                item =>
                  item.id ===
                  menu.parent_id,
              ) ?? null
            )
            : null,
        );
        setFormMenuId(menu.id,);
        setForm(
          buildFormFromMenu(menu,),
        );
        setOpenForm(level.level,);
      },
      [menus,],
    );

  /* =====================================================
     CLOSE
  ===================================================== */

  const closeForm =
    useCallback(
      () => {
        resetForm();
        setOpenForm(null,);
      },
      [resetForm,],
    );

  /* =====================================================
     SUBMIT
  ===================================================== */

  const submit =
    useCallback(
      async () => {

        if (
          !activeLevel
        ) {
          return;
        }
        try {

          /*
           * =================================================
           * EDIT
           * =================================================
           */

          if (
            editMenu
          ) {

            /*
             * Child tetap NULL.
             *
             * Menu Level tetap memakai
             * level menu-nya.
             */

          const editLevel =
            editMenu.parent_id
              ? activeLevel.level + 1
              : activeLevel.level;

            await updateMenu(
              editMenu.id,
              buildUpdateMenuPayload(
                editLevel,
                form,
                editMenu.parent_id,
              ),
            );
          }

          /*
           * =================================================
           * CREATE
           * =================================================
           */

          else {
            /*
             * Ada parent:
             *   → CHILD
             *   → level = null
             *
             * Tidak ada parent:
             *   → MENU LEVEL
             *   → level = activeLevel.level
             */

            const menuLevel =
              parentMenu
                ? activeLevel.level + 1
                : activeLevel.level;

            const parentId =
              parentMenu?.id ??
              null;
            await createMenu(
              buildCreateMenuPayload(
                menuLevel,
                form,
                parentId,
              ),
            );
          }
          closeForm();
          await loadMenus();
        } catch (error) {
          console.error(
            error,
          );
          throw error;
        }
      },
      [
        activeLevel,
        editMenu,
        form,
        parentMenu,
        closeForm,
        loadMenus,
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
          await deleteMenu(id);
          await loadMenus();
        } catch (error) {
          console.error(error);
          throw error;
        }
      },
      [loadMenus,],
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
        try {
          await toggleMenu(id, { is_active: active });
          await loadMenus();
        } catch (error) {
          console.error(error);
          throw error;
        }
      },
      [loadMenus,],
    );

  /* =====================================================
     RETURN
  ===================================================== */

  return {
    loading,
    menus,
    form,
    editMenu,
    activeLevel,
    parentMenu,
    openForm,
    formMenuId,     
    loadMenus,
    updateField,
    openCreate,
    openEdit,
    closeForm,
    submit,
    remove,
    toggle,
  };
}
