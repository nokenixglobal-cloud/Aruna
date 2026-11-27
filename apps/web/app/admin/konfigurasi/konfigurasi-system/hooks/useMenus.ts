//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\hooks\useMenus.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  MenuType,
  SelectOption,
  SystemMenuConfig,
  UseMenusResult,
} from "../types/menu.types";

import {
  getMasterMenus,
  getSystemConfiguration,
  saveSystemConfiguration,
} from "../services/menu.service";

import {
  getIcon,
} from "@/constants/icons";

/* =====================================================
   NORMALIZE CONFIGURATION
===================================================== */

function normalizeConfig(
  result: unknown,
): string[] {

  if (Array.isArray(result)) {

    return result
      .map((item) => {

        if (
          typeof item === "string"
        ) {
          return item;
        }

        if (
          item &&
          typeof item === "object" &&
          "menu_id" in item
        ) {

          const menuId =
            (
              item as {
                menu_id?: unknown;
              }
            ).menu_id;

          return typeof menuId === "string"
            ? menuId
            : null;

        }

        return null;

      })
      .filter(
        (
          item,
        ): item is string =>
          Boolean(item),
      );

  }

  if (
    result &&
    typeof result === "object"
  ) {

    const data =
      (
        result as {
          data?: unknown;
        }
      ).data;

    if (
      Array.isArray(data)
    ) {
      return normalizeConfig(data);
    }

    const menuIds =
      (
        result as {
          menu_ids?: unknown;
        }
      ).menu_ids;

    if (
      Array.isArray(menuIds)
    ) {

      return menuIds.filter(
        (
          item,
        ): item is string =>
          typeof item === "string",
      );

    }

  }

  return [];

}

/* =====================================================
   HOOK
===================================================== */

export default function useMenus(): UseMenusResult {

  /* ===================================================
     STATE
  =================================================== */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState<string | null>(
    null,
  );

  const [
    masterMenus,
    setMasterMenus,
  ] = useState<MenuType[]>([]);

  const [
    config,
    setConfig,
  ] = useState<SystemMenuConfig>({
    menu_ids: [],
  });

  const [
    savedConfig,
    setSavedConfig,
  ] = useState<SystemMenuConfig>({
    menu_ids: [],
  });

  const [
    openNode,
    setOpenNode,
  ] = useState<
    Record<string, boolean>
  >({});

  /* ===================================================
     LOAD DATA
  =================================================== */

  const loadData =
    useCallback(async () => {

      try {

        setLoading(true);
        setErrorMessage(null);

        const [
          menus,
          configuration,
        ] = await Promise.all([
          getMasterMenus(),
          getSystemConfiguration(),
        ]);

        const menuIds =
          normalizeConfig(
            configuration,
          );

        setMasterMenus(
          menus,
        );

        setConfig({
          menu_ids:
            menuIds,
        });

        setSavedConfig({
          menu_ids: [
            ...menuIds,
          ],
        });

        setOpenNode({});

      } catch (error) {

        console.error(
          "LOAD SYSTEM MENU ERROR:",
          error,
        );

        setMasterMenus([]);
        setConfig({
          menu_ids: [],
        });
        setSavedConfig({
          menu_ids: [],
        });

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil konfigurasi menu system.",
        );

      } finally {

        setLoading(false);

      }

    }, []);

  useEffect(() => {

    void loadData();

  }, [
    loadData,
  ]);

  /* ===================================================
     GET CHILDREN
  =================================================== */

  const getChildren =
    useCallback(
      (
        parentId:
          string | null,
      ): MenuType[] => {

        return masterMenus

          .filter(
            (menu) =>
              (menu.parent_id ?? null) ===
                parentId &&
              config.menu_ids.includes(
                menu.id,
              ),
          )

          .sort(
            (a, b) =>
              a.order_number -
              b.order_number,
          );

      },
      [
        masterMenus,
        config.menu_ids,
      ],
    );

  /* ===================================================
     GET AVAILABLE MENUS
  =================================================== */

  const getAvailableMenus =
    useCallback(
      (
        parentId:
          string | null,
      ): SelectOption[] => {

        return masterMenus

          .filter(
            (menu) => {

              /*
               * Jangan tampilkan menu
               * yang sudah dikonfigurasi.
               */
              if (
                config.menu_ids.includes(
                  menu.id,
                )
              ) {
                return false;
              }

              /*
               * ROOT SYSTEM
               *
               * Hanya menu Level 0
               * tanpa parent.
               */
              if (
                parentId === null
              ) {

                return (
                  Number(menu.level) === 0 &&
                  (menu.parent_id ?? null) === null
                );

              }

              /*
               * CHILD
               */
              return (
                String(
                  menu.parent_id,
                ) ===
                String(parentId)
              );

            },
          )

          .sort(
            (a, b) =>
              (a.order_number ?? 0) -
              (b.order_number ?? 0),
          )

          .map(
            (menu) => ({
              value:
                menu.id,

              label:
                `${menu.label} • ${menu.key}`,

              icon:
                getIcon(
                  menu.icon,
                ),
            }),
          );

      },
      [
        masterMenus,
        config.menu_ids,
      ],
    );

  /* ===================================================
     IS DIRTY
  =================================================== */

  const isDirty =
    useCallback(
      (): boolean => {

        if (
          config.menu_ids.length !==
          savedConfig.menu_ids.length
        ) {
          return true;
        }

        const saved =
          new Set(
            savedConfig.menu_ids,
          );

        return config.menu_ids.some(
          (menuId) =>
            !saved.has(
              menuId,
            ),
        );

      },
      [
        config.menu_ids,
        savedConfig.menu_ids,
      ],
    );

  /* ===================================================
     ADD MENU
  =================================================== */

  const addMenu =
    useCallback(
      (
        parentId:
          string | null,
        menuId:
          string,
      ) => {

        setConfig(
          (prev) => {

            if (
              prev.menu_ids.includes(
                menuId,
              )
            ) {
              return prev;
            }

            return {
              ...prev,

              menu_ids: [
                ...prev.menu_ids,
                menuId,
              ],
            };

          },
        );

        /*
         * Setelah child ditambahkan,
         * parent otomatis dibuka.
         */
        if (parentId) {

          setOpenNode(
            (prev) => ({

              ...prev,

              [
                parentId
              ]: true,

            }),
          );

        }

      },
      [],
    );

  /* ===================================================
     REMOVE MENU
  =================================================== */

  const removeMenu =
    useCallback(
      (
        menuId:
          string,
      ) => {

        const removedIds = new Set<string>([menuId]);
        const collectChildren = (parentId: string) => {
          for (const child of masterMenus) {
            if (child.parent_id === parentId && !removedIds.has(child.id)) {
              removedIds.add(child.id);
              collectChildren(child.id);
            }
          }
        };
        collectChildren(menuId);

        setConfig(
          (prev) => ({

            ...prev,

            menu_ids:
              prev.menu_ids.filter(
                (id) =>
                  !removedIds.has(id),
              ),

          }),
        );

      },
      [masterMenus],
    );

  /* ===================================================
     SAVE CONFIGURATION
  =================================================== */

  const saveConfig =
    useCallback(async (): Promise<boolean> => {

      if (
        !isDirty() ||
        saving
      ) {
        return false;
      }

      try {

        setSaving(true);
        setErrorMessage(null);

        await saveSystemConfiguration(
          config.menu_ids,
        );

        setSavedConfig({
          menu_ids: [
            ...config.menu_ids,
          ],
        });

        return true;

      } catch (error) {

        console.error(
          "SAVE SYSTEM MENU ERROR:",
          error,
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal menyimpan konfigurasi menu system.",
        );

        return false;

      } finally {

        setSaving(false);

      }

    }, [
      config.menu_ids,
      isDirty,
      saving,
    ]);

  /* ===================================================
     RETURN
  =================================================== */

  return {

    loading,

    saving,

    errorMessage,

    masterMenus,

    config,

    savedConfig,

    openNode,

    setOpenNode,

    getChildren,

    getAvailableMenus,

    isDirty,

    loadData,

    addMenu,

    removeMenu,

    saveConfig,

  };

}
