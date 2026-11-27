//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\hooks\useMenus.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  MenuType,
  BidangUsaha,
  BidangUsahaMenu,
  SelectOption,
  UseMenusResult,
  BidangUsahaConfirmAction,
} from "../types/menu.types";

import {
  getMasterMenus,
  getBidangUsaha,
  getConfigurations,
  getConfiguration,
  saveConfiguration,
} from "../services/menu.service";
import { getIcon } from "@/constants/icons";

/* =====================================================
   HOOK
===================================================== */

export default function useMenus(): UseMenusResult {

  /* =====================================================
     STATE
  ===================================================== */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    savingBidangUsahaId,
    setSavingBidangUsahaId,
  ] = useState<string | null>(null);

  const [
    masterMenus,
    setMasterMenus,
  ] = useState<MenuType[]>([]);

  const [
    bidangUsaha,
    setBidangUsaha,
  ] = useState<BidangUsaha[]>([]);

  /* =====================================================
     CURRENT CONFIGURATION
  ===================================================== */

  const [
    configs,
    setConfigs,
  ] = useState<BidangUsahaMenu[]>([]);

  /* =====================================================
     SAVED CONFIGURATION
     Digunakan untuk mendeteksi perubahan per Card
  ===================================================== */

  const [
    savedConfigs,
    setSavedConfigs,
  ] = useState<BidangUsahaMenu[]>([]);

  /* =====================================================
     OPEN NODE
  ===================================================== */

  const [
    openNode,
    setOpenNode,
  ] = useState<
    Record<string, boolean>
  >({});

  /* =====================================================
     CONFIRMATION MODAL
  ===================================================== */

  const [
    confirmOpen,
    setConfirmOpen,
  ] = useState(false);

  const [
    confirmAction,
    setConfirmAction,
  ] = useState<BidangUsahaConfirmAction | null>(
    null,
  );

  const [
    confirmBidangUsahaId,
    setConfirmBidangUsahaId,
  ] = useState<string | null>(null);

  const [
    confirmMenuId,
    setConfirmMenuId,
  ] = useState<string | null>(null);

  /* =====================================================
     LOAD DATA
  ===================================================== */

  const loadData =
    useCallback(async () => {

      try {

        setLoading(true);

        const [
          menus,
          bidang,
          list,
        ] = await Promise.all([
          getMasterMenus(),
          getBidangUsaha(),
          getConfigurations(),
        ]);

        setMasterMenus(
          menus,
        );

        setBidangUsaha(
          bidang,
        );

        const configsResult:
          BidangUsahaMenu[] = [];

        for (const item of list) {

          const detail =
            await getConfiguration(
              item.bidang_usaha_id,
            );

          configsResult.push({

            bidang_usaha_id:
              item.bidang_usaha_id,

            menu_ids:
              detail.map(
                (row: any) =>
                  row.menu_id,
              ),

          });

        }

        setConfigs(
          configsResult,
        );

        setSavedConfigs(
          configsResult.map(
            (config) => ({

              bidang_usaha_id:
                config.bidang_usaha_id,

              menu_ids: [
                ...config.menu_ids,
              ],

            }),
          ),
        );

        /*
         * Semua Card dan Node
         * dimulai dalam kondisi tertutup.
         */
        setOpenNode({});

      } finally {

        setLoading(false);

      }

    }, []);

  useEffect(() => {

    void loadData();

  }, [
    loadData,
  ]);

  /* =====================================================
     AVAILABLE BIDANG USAHA
  ===================================================== */

  const availableBidangUsaha =
    useMemo(() => {

      const used =
        new Set(
          configs.map(
            (item) =>
              item.bidang_usaha_id,
          ),
        );

      return bidangUsaha.filter(
        (item) =>
          !used.has(
            item.id,
          ),
      );

    }, [
      bidangUsaha,
      configs,
    ]);

  /* =====================================================
     CHECK CONFIGURATION CHANGES
  ===================================================== */

  const isConfigDirty =
    useCallback(
      (
        bidangUsahaId: string,
      ): boolean => {

        const current =
          configs.find(
            (item) =>
              item.bidang_usaha_id ===
              bidangUsahaId,
          );

        const saved =
          savedConfigs.find(
            (item) =>
              item.bidang_usaha_id ===
              bidangUsahaId,
          );

        if (!current && !saved) {
          return false;
        }

        if (!current || !saved) {
          return true;
        }

        if (
          current.menu_ids.length !==
          saved.menu_ids.length
        ) {
          return true;
        }

        const savedMenuIds =
          new Set(
            saved.menu_ids,
          );

        return current.menu_ids.some(
          (menuId) =>
            !savedMenuIds.has(
              menuId,
            ),
        );

      },
      [
        configs,
        savedConfigs,
      ],
    );

  /* =====================================================
     GET CHILDREN
  ===================================================== */

  const getChildren =
    useCallback(
      (
        bidangUsahaId: string,
        parentId: string | null,
      ): MenuType[] => {

        const config =
          configs.find(
            (item) =>
              item.bidang_usaha_id ===
              bidangUsahaId,
          );

        if (!config) {
          return [];
        }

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
        configs,
        masterMenus,
      ],
    );

  /* =====================================================
     GET AVAILABLE MENUS

     RULE:
     -----------------------------------------------------
     parentId === null
       → hanya menu level 2 ROOT
       → level === 2
       → parent_id === null

     parentId !== null
       → hanya child langsung dari parent
       → menu.parent_id === parentId

     Tidak menggunakan:
     - label
     - key
     - module
     - route

     Struktur menu sepenuhnya mengikuti parent_id
     dari database.
  ===================================================== */

  const getAvailableMenus =
    useCallback(
      (
        bidangUsahaId: string,
        parentId: string | null,
      ): SelectOption[] => {

        const config =
          configs.find(
            (item) =>
              item.bidang_usaha_id ===
              bidangUsahaId,
          );

        if (!config) {
          return [];
        }

        return masterMenus

          .filter(
            (menu) => {

              /*
               * Menu yang sudah dikonfigurasi
               * tidak boleh muncul lagi.
               */
              if (
                config.menu_ids.includes(
                  menu.id,
                )
              ) {
                return false;
              }

              /*
               * =================================================
               * ROOT MENU BIDANG USAHA
               *
               * Hanya:
               *
               * level = 2
               * parent_id = null
               *
               * Jadi menu level 2 yang sudah menjadi
               * child dari menu level 1 TIDAK akan muncul.
               * =================================================
               */
              if (
                parentId === null
              ) {

                return (
                  Number(menu.level) === 2 &&
                  (menu.parent_id ?? null) === null
                );

              }

              /*
               * =================================================
               * CHILD MENU
               *
               * Hanya child langsung dari parent.
               * =================================================
               */
              return (
                String(menu.parent_id) ===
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
              value: menu.id,
              label: menu.label,
              icon: getIcon(menu.icon),
            }),
          );

      },
      [
        configs,
        masterMenus,
      ],
    );

  /* =====================================================
     ADD BIDANG USAHA
  ===================================================== */

  const addBidangUsaha =
    useCallback(
      (
        bidangUsahaId: string,
      ) => {

        setConfigs(
          (prev) => {

            const exists =
              prev.some(
                (item) =>
                  item.bidang_usaha_id ===
                  bidangUsahaId,
              );

            if (exists) {
              return prev;
            }

            return [

              ...prev,

              {

                bidang_usaha_id:
                  bidangUsahaId,

                menu_ids: [],

              },

            ];

          },
        );

      },
      [],
    );

  /* =====================================================
     REMOVE BIDANG USAHA
  ===================================================== */

  const removeBidangUsaha =
    useCallback(
      async (
        bidangUsahaId: string,
      ) => {

        setSaving(true);

        setSavingBidangUsahaId(
          bidangUsahaId,
        );

        try {

          await saveConfiguration(
            bidangUsahaId,
            [],
          );

          setConfigs(
            (prev) =>
              prev.filter(
                (item) =>
                  item.bidang_usaha_id !==
                  bidangUsahaId,
              ),
          );

          setSavedConfigs(
            (prev) =>
              prev.filter(
                (item) =>
                  item.bidang_usaha_id !==
                  bidangUsahaId,
              ),
          );

        } finally {

          setSaving(false);

          setSavingBidangUsahaId(
            null,
          );

        }

      },
      [],
    );

  /* =====================================================
     ADD MENU
     Hanya mengubah STATE.
     API dipanggil saat tombol SIMPAN.
  ===================================================== */

  const addMenu =
    useCallback(
      (
        bidangUsahaId: string,
        parentId: string | null,
        menuId: string,
      ) => {

        setConfigs(
          (prev) => {

            const exists =
              prev.find(
                (item) =>
                  item.bidang_usaha_id ===
                  bidangUsahaId,
              );

            if (!exists) {

              return [

                ...prev,

                {

                  bidang_usaha_id:
                    bidangUsahaId,

                  menu_ids: [
                    menuId,
                  ],

                },

              ];

            }

            return prev.map(
              (config) => {

                if (
                  config.bidang_usaha_id !==
                  bidangUsahaId
                ) {
                  return config;
                }

                if (
                  config.menu_ids.includes(
                    menuId,
                  )
                ) {
                  return config;
                }

                return {

                  ...config,

                  menu_ids: [

                    ...config.menu_ids,

                    menuId,

                  ],

                };

              },
            );

          },
        );

        /*
         * Setelah menambahkan child,
         * parent otomatis dibuka.
         */
        if (parentId) {

          setOpenNode(
            (prev) => ({

              ...prev,

              [
                `${bidangUsahaId}-${parentId}`
              ]: true,

            }),
          );

        }

      },
      [],
    );

  /* =====================================================
     REMOVE MENU
     Hanya mengubah STATE.
     API dipanggil saat tombol SIMPAN.
  ===================================================== */

  const removeMenu =
    useCallback(
      (
        bidangUsahaId: string,
        menuId: string,
      ) => {

        setConfigs(
          (prev) =>
            prev.map(
              (config) => {

                if (
                  config.bidang_usaha_id !==
                  bidangUsahaId
                ) {
                  return config;
                }

                return {

                  ...config,

                  menu_ids:
                    config.menu_ids.filter(
                      (id) =>
                        id !== menuId,
                    ),

                };

              },
            ),
        );

        /*
         * Bersihkan state open node
         * untuk menu yang dihapus.
         */
        setOpenNode(
          (prev) => {

            const next = {
              ...prev,
            };

            delete next[
              `${bidangUsahaId}-${menuId}`
            ];

            return next;

          },
        );

      },
      [],
    );

  /* =====================================================
     CREATE CONFIGURATION
     Konfigurasi baru langsung disimpan.
  ===================================================== */

  const createConfiguration =
    useCallback(
      async (
        bidangUsahaId: string,
        menuId: string,
      ) => {

        setSaving(true);

        setSavingBidangUsahaId(
          bidangUsahaId,
        );

        try {

          await saveConfiguration(
            bidangUsahaId,
            [menuId],
          );

          await loadData();

        } finally {

          setSaving(false);

          setSavingBidangUsahaId(
            null,
          );

        }

      },
      [
        loadData,
      ],
    );

  /* =====================================================
     SAVE CONFIGURATION
  ===================================================== */

  const saveConfig =
    useCallback(
      async (
        bidangUsahaId: string,
      ) => {

        const config =
          configs.find(
            (item) =>
              item.bidang_usaha_id ===
              bidangUsahaId,
          );

        if (!config) {
          return;
        }

        /*
         * Tidak ada perubahan,
         * tidak perlu request API.
         */
        if (
          !isConfigDirty(
            bidangUsahaId,
          )
        ) {
          return;
        }

        try {

          setSaving(true);

          setSavingBidangUsahaId(
            bidangUsahaId,
          );

          await saveConfiguration(

            bidangUsahaId,

            config.menu_ids,

          );

          /*
           * Jadikan konfigurasi saat ini
           * sebagai konfigurasi tersimpan.
           */
          setSavedConfigs(
            (prev) => {

              const exists =
                prev.some(
                  (item) =>
                    item.bidang_usaha_id ===
                    bidangUsahaId,
                );

              if (!exists) {

                return [

                  ...prev,

                  {

                    bidang_usaha_id:
                      bidangUsahaId,

                    menu_ids: [
                      ...config.menu_ids,
                    ],

                  },

                ];

              }

              return prev.map(
                (item) => {

                  if (
                    item.bidang_usaha_id !==
                    bidangUsahaId
                  ) {
                    return item;
                  }

                  return {

                    ...item,

                    menu_ids: [
                      ...config.menu_ids,
                    ],

                  };

                },
              );

            },
          );

        } finally {

          setSaving(false);

          setSavingBidangUsahaId(
            null,
          );

        }

      },
      [
        configs,
        isConfigDirty,
      ],
    );

  /* =====================================================
     REQUEST DELETE MENU
  ===================================================== */

  const requestDeleteMenu =
    useCallback(
      (
        bidangUsahaId: string,
        menuId: string,
      ) => {

        setConfirmAction(
          "delete-menu",
        );

        setConfirmBidangUsahaId(
          bidangUsahaId,
        );

        setConfirmMenuId(
          menuId,
        );

        setConfirmOpen(true);

      },
      [],
    );

  /* =====================================================
     REQUEST DELETE BIDANG USAHA
  ===================================================== */

  const requestDeleteBidangUsaha =
    useCallback(
      (
        bidangUsahaId: string,
      ) => {

        setConfirmAction(
          "delete-bidang-usaha",
        );

        setConfirmBidangUsahaId(
          bidangUsahaId,
        );

        setConfirmMenuId(
          null,
        );

        setConfirmOpen(true);

      },
      [],
    );

  /* =====================================================
     REQUEST SAVE CONFIGURATION
  ===================================================== */

  const requestSaveConfig =
    useCallback(
      (
        bidangUsahaId: string,
      ) => {

        if (
          saving ||
          !isConfigDirty(
            bidangUsahaId,
          )
        ) {
          return;
        }

        setConfirmAction(
          "save-config",
        );

        setConfirmBidangUsahaId(
          bidangUsahaId,
        );

        setConfirmMenuId(
          null,
        );

        setConfirmOpen(true);

      },
      [
        saving,
        isConfigDirty,
      ],
    );

  /* =====================================================
     CANCEL CONFIRMATION
  ===================================================== */

  const cancelConfirm =
    useCallback(() => {

      if (saving) {
        return;
      }

      setConfirmOpen(false);

      setConfirmAction(null);

      setConfirmBidangUsahaId(null);

      setConfirmMenuId(null);

    }, [
      saving,
    ]);

  /* =====================================================
     CONFIRM ACTION
  ===================================================== */

  const confirmActionHandler =
    useCallback(async () => {

      if (
        !confirmAction ||
        !confirmBidangUsahaId
      ) {
        return;
      }

      /*
       * DELETE MENU
       */
      if (
        confirmAction ===
          "delete-menu" &&
        confirmMenuId
      ) {

        removeMenu(
          confirmBidangUsahaId,
          confirmMenuId,
        );

        setConfirmOpen(false);

        setConfirmAction(null);

        setConfirmBidangUsahaId(null);

        setConfirmMenuId(null);

        return;
      }

      /*
       * DELETE BIDANG USAHA
       */
      if (
        confirmAction ===
        "delete-bidang-usaha"
      ) {

        try {

          await removeBidangUsaha(
            confirmBidangUsahaId,
          );

          setConfirmOpen(false);

          setConfirmAction(null);

          setConfirmBidangUsahaId(null);

          setConfirmMenuId(null);

        } catch {
          /*
           * Modal tetap terbuka apabila
           * proses delete gagal.
           */
        }

        return;
      }

      /*
       * SAVE CONFIGURATION
       */
      if (
        confirmAction ===
        "save-config"
      ) {

        try {

          await saveConfig(
            confirmBidangUsahaId,
          );

          setConfirmOpen(false);

          setConfirmAction(null);

          setConfirmBidangUsahaId(null);

          setConfirmMenuId(null);

        } catch {
          /*
           * Modal tetap terbuka apabila
           * proses save gagal.
           */
        }

      }

    }, [
      confirmAction,
      confirmBidangUsahaId,
      confirmMenuId,
      removeMenu,
      removeBidangUsaha,
      saveConfig,
    ]);

  /* =====================================================
     RETURN
  ===================================================== */

  return {

    /* ---------------- DATA ---------------- */

    loading,

    saving,

    savingBidangUsahaId,

    masterMenus,

    bidangUsaha,

    configs,

    availableBidangUsaha,

    /* ---------------- UI ---------------- */

    openNode,

    setOpenNode,

    confirmOpen,

    confirmAction,

    confirmBidangUsahaId,

    confirmMenuId,

    /* ---------------- HELPER ---------------- */

    getChildren,

    getAvailableMenus,

    isConfigDirty,

    /* ---------------- ACTION ---------------- */

    loadData,

    createConfiguration,

    addBidangUsaha,

    removeBidangUsaha,

    addMenu,

    removeMenu,

    saveConfig,

    requestDeleteMenu,

    requestDeleteBidangUsaha,

    requestSaveConfig,

    cancelConfirm,

    confirmActionHandler,

  };

}