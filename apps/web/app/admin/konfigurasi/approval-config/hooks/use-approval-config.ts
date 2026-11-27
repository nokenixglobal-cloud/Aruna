// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/hooks/use-approval-config.ts
// ==========================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getMasterMenus,
  getBidangUsaha,
  getMenuBidangUsaha,
  getMenuBidangUsahaDetail,
  getApprovalConfigs,
  enableApproval,
  disableApproval,
} from "../services/approval-config.service";

import type {
  ApprovalConfig,
  ApprovalMenu,
  ApprovalBidangUsaha,
  MenuBidangUsahaConfig,
  ApprovalMenuGroup,
  ApprovalMenuItem,
  ApprovalConfigSummary,
  ApprovalGroupChanges,
  UseApprovalConfigResult,
} from "../types/approval-config.types";


/* =====================================================
   HOOK
===================================================== */

export default function useApprovalConfig():
  UseApprovalConfigResult {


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
    savingMenuId,
    setSavingMenuId,
  ] = useState<string | null>(null);

  const [
    savingGroupKey,
    setSavingGroupKey,
  ] = useState<string | null>(null);

  const [
    masterMenus,
    setMasterMenus,
  ] = useState<ApprovalMenu[]>([]);

  const [
    bidangUsaha,
    setBidangUsaha,
  ] = useState<ApprovalBidangUsaha[]>([]);

  const [
    menuBidangUsaha,
    setMenuBidangUsaha,
  ] = useState<MenuBidangUsahaConfig[]>([]);

  const [
    configs,
    setConfigs,
  ] = useState<ApprovalConfig[]>([]);

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    openGroup,
    setOpenGroup,
  ] = useState<Record<string, boolean>>({});

  const [
    pendingChanges,
    setPendingChanges,
  ] = useState<
    Record<
      string,
      ApprovalGroupChanges
    >
  >({});


  /* =====================================================
     LOAD DATA
  ===================================================== */

  const loadData =
    useCallback(
      async () => {

        try {

          setLoading(true);

          const [
            menus,
            bidang,
            menuBidangList,
            approvalConfigs,
          ] = await Promise.all([
            getMasterMenus(),
            getBidangUsaha(),
            getMenuBidangUsaha(),
            getApprovalConfigs(),
          ]);


          /* -----------------------------------------------
             LOAD DETAIL MENU BIDANG USAHA
          ------------------------------------------------ */

          const menuBidangConfigs:
            MenuBidangUsahaConfig[] =
            await Promise.all(

              (menuBidangList ?? []).map(
                async (item) => {

                  const detail =
                    await getMenuBidangUsahaDetail(
                      item.bidang_usaha_id,
                    );

                  const menuIds =
                    Array.isArray(detail)

                      ? detail
                          .map(
                            (row: any) =>
                              row?.menu_id,
                          )
                          .filter(
                            (
                              id: unknown,
                            ): id is string =>
                              Boolean(id),
                          )

                      : [];


                  return {

                    bidang_usaha_id:
                      String(
                        item.bidang_usaha_id,
                      ),

                    menu_ids:
                      menuIds,

                  };

                },
              ),
            );


          /* -----------------------------------------------
             SORT BIDANG USAHA
          ------------------------------------------------ */

          menuBidangConfigs.sort(
            (a, b) => {

              const bidangA =
                bidang.find(
                  (item) =>
                    String(item.id) ===
                    String(
                      a.bidang_usaha_id,
                    ),
                );

              const bidangB =
                bidang.find(
                  (item) =>
                    String(item.id) ===
                    String(
                      b.bidang_usaha_id,
                    ),
                );

              return (
                (bidangA?.sort_order ?? 0) -
                (bidangB?.sort_order ?? 0)
              );

            },
          );


          /* -----------------------------------------------
             SET STATE
          ------------------------------------------------ */

          setMasterMenus(
            menus ?? [],
          );

          setBidangUsaha(
            bidang ?? [],
          );

          setMenuBidangUsaha(
            menuBidangConfigs,
          );

          setConfigs(
            approvalConfigs ?? [],
          );

          setPendingChanges({});

          setOpenGroup({});

        } catch (error) {

          console.error(
            "LOAD APPROVAL CONFIG ERROR:",
            error,
          );

        } finally {

          setLoading(false);

        }

      },
      [],
    );


  /* =====================================================
     INITIAL LOAD
  ===================================================== */

  useEffect(
    () => {

      void loadData();

    },
    [
      loadData,
    ],
  );


  /* =====================================================
     APPROVAL CONFIG MAP
  ===================================================== */

  const configMap =
    useMemo(
      () => {

        const map =
          new Map<
            string,
            ApprovalConfig
          >();


        configs.forEach(
          (config) => {

            if (
              !config?.menu_id
            ) {
              return;
            }


            map.set(
              String(
                config.menu_id,
              ),
              config,
            );

          },
        );


        return map;

      },
      [
        configs,
      ],
    );


  /* =====================================================
     MASTER MENU MAP
  ===================================================== */

  const menuMap =
    useMemo(
      () => {

        const map =
          new Map<
            string,
            ApprovalMenu
          >();


        masterMenus.forEach(
          (menu) => {

            if (
              !menu?.id
            ) {
              return;
            }


            map.set(
              String(menu.id),
              menu,
            );

          },
        );


        return map;

      },
      [
        masterMenus,
      ],
    );


  /* =====================================================
     CHILDREN MAP
     
     HIERARCHY SELALU BERDASARKAN parent_id.
     
     Tidak menggunakan level.
  ===================================================== */

  const childrenMap =
    useMemo(
      () => {

        const map =
          new Map<
            string,
            ApprovalMenu[]
          >();


        masterMenus.forEach(
          (menu) => {

            if (
              !menu.parent_id
            ) {
              return;
            }


            const parentId =
              String(
                menu.parent_id,
              );


            const children =
              map.get(
                parentId,
              ) ?? [];


            children.push(
              menu,
            );


            map.set(
              parentId,
              children,
            );

          },
        );


        map.forEach(
          (
            children,
            parentId,
          ) => {

            children.sort(
              (a, b) =>
                (a.order_number ?? 0) -
                (b.order_number ?? 0),
            );


            map.set(
              parentId,
              children,
            );

          },
        );


        return map;

      },
      [
        masterMenus,
      ],
    );


  /* =====================================================
     SEARCH MATCH
     
     Jika child match:
       child
       parent
       ancestor
     
     semuanya dipertahankan.
  ===================================================== */

  const filteredMenuIds =
    useMemo(
      () => {

        const keyword =
          search
            .trim()
            .toLowerCase();


        if (
          !keyword
        ) {
          return null;
        }


        const matchedIds =
          new Set<string>();


        masterMenus.forEach(
          (menu) => {

            if (
              menu.is_active === false ||
              menu.is_visible === false
            ) {
              return;
            }


            const label =
              String(
                menu.label ?? "",
              )
                .toLowerCase();


            const key =
              String(
                menu.key ?? "",
              )
                .toLowerCase();


            const route =
              String(
                menu.route ?? "",
              )
                .toLowerCase();


            if (
              label.includes(keyword) ||
              key.includes(keyword) ||
              route.includes(keyword)
            ) {

              matchedIds.add(
                String(menu.id),
              );

            }

          },
        );


        const result =
          new Set<string>(
            matchedIds,
          );


        let changed = true;


        while (
          changed
        ) {

          changed = false;


          Array.from(
            result,
          ).forEach(
            (menuId) => {

              const menu =
                menuMap.get(
                  menuId,
                );


              if (
                !menu?.parent_id
              ) {
                return;
              }


              const parentId =
                String(
                  menu.parent_id,
                );


              if (
                result.has(
                  parentId,
                )
              ) {
                return;
              }


              result.add(
                parentId,
              );


              changed = true;

            },
          );

        }


        return result;

      },
      [
        masterMenus,
        menuMap,
        search,
      ],
    );


  /* =====================================================
     MENU VISIBILITY
  ===================================================== */

  const isMenuVisible =
    useCallback(
      (
        menu: ApprovalMenu,
      ) => {

        if (
          menu.is_active === false
        ) {
          return false;
        }


        if (
          menu.is_visible === false
        ) {
          return false;
        }


        if (
          filteredMenuIds === null
        ) {
          return true;
        }


        return filteredMenuIds.has(
          String(menu.id),
        );

      },
      [
        filteredMenuIds,
      ],
    );


  /* =====================================================
     CREATE MENU ITEM
  ===================================================== */

  const createMenuItem =
    useCallback(
      (
        menu: ApprovalMenu,
      ): ApprovalMenuItem => {

        const config =
          configMap.get(
            String(menu.id),
          ) ?? null;


        return {

          menu,

          config,

          supportApproval:
            config?.support_approval === true,

        };

      },
      [
        configMap,
      ],
    );


  /* =====================================================
     ADD ANCESTORS
     
     HANYA berdasarkan parent_id.
  ===================================================== */

  const addAncestorIds =
    useCallback(
      (
        initialIds: Set<string>,
      ) => {

        const result =
          new Set<string>(
            initialIds,
          );


        let changed = true;


        while (
          changed
        ) {

          changed = false;


          Array.from(
            result,
          ).forEach(
            (menuId) => {

              const menu =
                menuMap.get(
                  menuId,
                );


              if (
                !menu?.parent_id
              ) {
                return;
              }


              const parentId =
                String(
                  menu.parent_id,
                );


              if (
                result.has(
                  parentId,
                )
              ) {
                return;
              }


              result.add(
                parentId,
              );


              changed = true;

            },
          );

        }


        return result;

      },
      [
        menuMap,
      ],
    );


  /* =====================================================
     COMPANY ROOTS
     
     Company:
       level = 1
       parent_id = null
     
     Shared tidak masuk di sini.
  ===================================================== */

  const companyRoots =
    useMemo(
      () => {

        return masterMenus
          .filter(
            (menu) => {

              if (
                menu.is_active === false ||
                menu.is_visible === false
              ) {
                return false;
              }


              return (
                Number(menu.level) === 1 &&
                !menu.parent_id
              );

            },
          )
          .sort(
            (a, b) =>
              (a.order_number ?? 0) -
              (b.order_number ?? 0),
          );

      },
      [
        masterMenus,
      ],
    );


  /* =====================================================
     SHARED ROOTS
     
     Shared:
       level = 3
       parent_id = null
     
     Shared adalah navigator.
     Feature berada pada child-nya.
  ===================================================== */

  const sharedRoots =
    useMemo(
      () => {

        return masterMenus
          .filter(
            (menu) => {

              if (
                menu.is_active === false ||
                menu.is_visible === false
              ) {
                return false;
              }


              return (
                Number(menu.level) === 3 &&
                !menu.parent_id
              );

            },
          )
          .sort(
            (a, b) =>
              (a.order_number ?? 0) -
              (b.order_number ?? 0),
          );

      },
      [
        masterMenus,
      ],
    );


  /* =====================================================
     ADD-ON ROOTS

     Add-on modules are standalone Level 4 menus created
     from Master Menus, so their parent_id is commonly null.
  ===================================================== */

  const addonRoots =
    useMemo(
      () =>
        masterMenus
          .filter(
            (menu) =>
              menu.is_active !== false &&
              menu.is_visible !== false &&
              Number(menu.level) === 4 &&
              !menu.parent_id,
          )
          .sort(
            (a, b) =>
              (a.order_number ?? 0) -
              (b.order_number ?? 0),
          ),
      [masterMenus],
    );


  /* =====================================================
     BUILD COMPANY GROUPS
     
     Company:
       Level 1
          ↓
       seluruh descendant
     
     Shared:
       Level 3 tanpa parent
          ↓
       seluruh descendant
     
     Seluruh hierarchy ditentukan oleh parent_id.
  ===================================================== */

  const companyGroups =
    useMemo(
      (): ApprovalMenuGroup[] => {

        const result:
          ApprovalMenuGroup[] = [];


        /* =================================================
           COLLECT DESCENDANTS
           
           Tidak melihat level.
        ================================================= */

        const collectDescendants =
          (
            rootId: string,
          ): ApprovalMenu[] => {

            const result:
              ApprovalMenu[] = [];


            const visited =
              new Set<string>([
                rootId,
              ]);


            const queue:
              string[] = [
                rootId,
              ];


            while (
              queue.length > 0
            ) {

              const parentId =
                queue.shift();


              if (
                !parentId
              ) {
                continue;
              }


              const children =
                childrenMap.get(
                  parentId,
                ) ?? [];


              children
                .filter(
                  (menu) =>
                    menu.is_active !== false &&
                    menu.is_visible !== false,
                )
                .sort(
                  (a, b) =>
                    (a.order_number ?? 0) -
                    (b.order_number ?? 0),
                )
                .forEach(
                  (child) => {

                    const childId =
                      String(
                        child.id,
                      );


                    if (
                      visited.has(
                        childId,
                      )
                    ) {
                      return;
                    }


                    visited.add(
                      childId,
                    );


                    result.push(
                      child,
                    );


                    queue.push(
                      childId,
                    );

                  },
                );

            }


            return result;

          };


        /* =================================================
           COMPANY LEVEL 1
        ================================================= */

        companyRoots.forEach(
          (root) => {

            const rootId =
              String(
                root.id,
              );


            const descendants =
              collectDescendants(
                rootId,
              );


            if (
              filteredMenuIds !== null
            ) {

              const rootMatches =
                filteredMenuIds.has(
                  rootId,
                );


              const childMatches =
                descendants.some(
                  (menu) =>
                    filteredMenuIds.has(
                      String(menu.id),
                    ),
                );


              if (
                !rootMatches &&
                !childMatches
              ) {
                return;
              }

            }


            const rootItem =
              createMenuItem(
                root,
              );


            const descendantItems =
              descendants
                .filter(
                  isMenuVisible,
                )
                .map(
                  createMenuItem,
                );


            result.push({

              key:
                `company-${rootId}`,

              type:
                "company",

              bidangUsaha:
                null,

              menus:
                [
                  rootItem,
                  ...descendantItems,
                ],

            });

          },
        );


        /* =================================================
           STANDALONE ADD-ON LEVEL 4
        ================================================= */

        addonRoots.forEach((root) => {
          const rootId = String(root.id);
          const descendants = collectDescendants(rootId);

          if (filteredMenuIds !== null) {
            const hasMatch =
              filteredMenuIds.has(rootId) ||
              descendants.some((menu) =>
                filteredMenuIds.has(String(menu.id)),
              );

            if (!hasMatch) return;
          }

          result.push({
            key: `addon-${rootId}`,
            type: "addon",
            bidangUsaha: null,
            menus: [
              createMenuItem(root),
              ...descendants
                .filter(isMenuVisible)
                .map(createMenuItem),
            ],
          });
        });


/* =================================================
   SHARED
     
   Shared Navigator:
     level = 3
     parent_id = null

   Child Shared:
     level = 4
     parent_id = ID Shared

   Hierarchy DITENTUKAN OLEH parent_id.
   Level hanya informasi, BUKAN penentu hierarchy.
================================================= */

if (sharedRoots.length > 0) {

  const sharedMenus: ApprovalMenu[] = [];

  const visited =
    new Set<string>();


  /*
   * Ambil Shared Navigator + seluruh child.
   */
  const collectShared =
    (
      parentId: string,
    ): void => {

      const children =
        childrenMap.get(
          parentId,
        ) ?? [];


      children
        .filter(
          (child) =>
            child.is_active !== false &&
            child.is_visible !== false,
        )
        .sort(
          (a, b) =>
            (a.order_number ?? 0) -
            (b.order_number ?? 0),
        )
        .forEach(
          (child) => {

            const childId =
              String(
                child.id,
              );


            if (
              visited.has(
                childId,
              )
            ) {
              return;
            }


            visited.add(
              childId,
            );


            /*
             * CHILD SHARED MASUK.
             *
             * Tidak peduli:
             * level 4
             * level 5
             * level 6
             * dst.
             */
            sharedMenus.push(
              child,
            );


            /*
             * Lanjutkan ke child berikutnya.
             */
            collectShared(
              childId,
            );

          },
        );

    };


  /*
   * Shared root tetap dimasukkan sebagai navigator.
   */
  sharedRoots.forEach(
    (root) => {

      const rootId =
        String(
          root.id,
        );


      if (
        visited.has(
          rootId,
        )
      ) {
        return;
      }


      visited.add(
        rootId,
      );


      /*
       * Shared Navigator.
       */
      sharedMenus.push(
        root,
      );


      /*
       * Ambil SEMUA child.
       *
       * Termasuk Level 4.
       */
      collectShared(
        rootId,
      );

    },
  );


  /*
   * Search.
   */
  const filteredSharedMenus =
    sharedMenus.filter(
      (menu) => {

        if (
          filteredMenuIds === null
        ) {
          return true;
        }


        return filteredMenuIds.has(
          String(
            menu.id,
          ),
        );

      },
    );


  /*
   * Satu Card: Shared
   */
  if (
    filteredSharedMenus.length > 0
  ) {

    result.push({

      key:
        "company-shared",

      type:
        "company",

      bidangUsaha:
        null,

      menus:
        filteredSharedMenus.map(
          createMenuItem,
        ),

    });

  }

}


        return result;

      },
      [
        companyRoots,
        addonRoots,
        sharedRoots,
        childrenMap,
        filteredMenuIds,
        isMenuVisible,
        createMenuItem,
      ],
    );


  /* =====================================================
     BUILD BIDANG USAHA GROUPS
     
     Menu yang sudah dikonfigurasi:
       - menu feature
       - seluruh ancestor
     
     Hierarchy tetap berdasarkan parent_id.
     
     Tidak membatasi level.
  ===================================================== */

  const bidangUsahaGroups =
    useMemo(
      (): ApprovalMenuGroup[] => {

        const result:
          ApprovalMenuGroup[] = [];


        const sortedBidangUsaha =
          [...bidangUsaha]
            .sort(
              (a, b) =>
                (a.sort_order ?? 0) -
                (b.sort_order ?? 0),
            );


        sortedBidangUsaha.forEach(
          (bidang) => {

            const bidangConfig =
              menuBidangUsaha.find(
                (item) =>
                  String(
                    item.bidang_usaha_id,
                  ) ===
                  String(
                    bidang.id,
                  ),
              );


            if (
              !bidangConfig
            ) {
              return;
            }


            const configuredIds =
              new Set<string>(
                Array.isArray(
                  bidangConfig.menu_ids,
                )
                  ? bidangConfig.menu_ids.map(
                      (id) =>
                        String(id),
                    )
                  : [],
              );


            if (
              configuredIds.size === 0
            ) {
              return;
            }


            const hierarchyIds =
              addAncestorIds(
                configuredIds,
              );


            const bidangMenus =
              Array.from(
                hierarchyIds,
              )
                .map(
                  (menuId) =>
                    menuMap.get(
                      menuId,
                    ),
                )
                .filter(
                  (
                    menu,
                  ): menu is ApprovalMenu =>
                    Boolean(menu),
                )
                .filter(
                  isMenuVisible,
                )
                .sort(
                  (a, b) => {

                    const orderDiff =
                      (a.order_number ?? 0) -
                      (b.order_number ?? 0);


                    if (
                      orderDiff !== 0
                    ) {
                      return orderDiff;
                    }


                    return (
                      Number(
                        a.level ?? 0,
                      ) -
                      Number(
                        b.level ?? 0,
                      )
                    );

                  },
                )
                .map(
                  createMenuItem,
                );


            if (
              bidangMenus.length === 0
            ) {
              return;
            }


            result.push({

              key:
                `bidang-usaha-${bidang.id}`,

              type:
                "bidang_usaha",

              bidangUsaha:
                bidang,

              menus:
                bidangMenus,

            });

          },
        );


        return result;

      },
      [
        bidangUsaha,
        menuBidangUsaha,
        menuMap,
        isMenuVisible,
        createMenuItem,
        addAncestorIds,
      ],
    );


  /* =====================================================
     FINAL GROUPS
  ===================================================== */

  const groups =
    useMemo(
      (): ApprovalMenuGroup[] => {

        return [
          ...companyGroups.filter(
            (group) => group.type === "company",
          ),
          ...companyGroups.filter(
            (group) => group.type === "addon",
          ),
          ...bidangUsahaGroups,
        ];

      },
      [
        companyGroups,
        bidangUsahaGroups,
      ],
    );


  /* =====================================================
     SUMMARY
     
     FEATURE = MENU TANPA CHILD.
     
     Navigator tidak dihitung.
     
     Tidak menggunakan level untuk menentukan feature.
  ===================================================== */

  const summary =
    useMemo(
      (): ApprovalConfigSummary => {

        const approvalItems:
          ApprovalMenuItem[] = [];


        const seenMenuIds =
          new Set<string>();


        groups.forEach(
          (group) => {

            group.menus.forEach(
              (item) => {

                const menu =
                  item.menu;


                const menuId =
                  String(
                    menu.id,
                  );


                if (
                  seenMenuIds.has(
                    menuId,
                  )
                ) {
                  return;
                }


                const children =
                  childrenMap.get(
                    menuId,
                  ) ?? [];


                /*
                 * Menu yang memiliki child
                 * adalah navigator/group.
                 */
                if (
                  children.length > 0
                ) {
                  return;
                }


                /*
                 * Level 1 Company adalah navigator.
                 */
                if (
                  Number(menu.level) === 1
                ) {
                  return;
                }


                /*
                 * Shared root adalah navigator.
                 *
                 * Level 3 tanpa parent_id.
                 */
                if (
                  Number(menu.level) === 3 &&
                  !menu.parent_id
                ) {
                  return;
                }


                seenMenuIds.add(
                  menuId,
                );


                approvalItems.push(
                  item,
                );

              },
            );

          },
        );


        const supportedMenuIds =
          new Set<string>();


        approvalItems.forEach(
          (item) => {

            if (
              item.supportApproval
            ) {

              supportedMenuIds.add(
                String(
                  item.menu.id,
                ),
              );

            }

          },
        );


        const companyMenuIds =
          new Set<string>();


        companyGroups.forEach(
          (group) => {

            group.menus.forEach(
              (item) => {

                const menu =
                  item.menu;


                const menuId =
                  String(
                    menu.id,
                  );


                const children =
                  childrenMap.get(
                    menuId,
                  ) ?? [];


                if (
                  children.length > 0
                ) {
                  return;
                }


                if (
                  Number(menu.level) === 1
                ) {
                  return;
                }


                /*
                 * Shared navigator bukan feature.
                 */
                if (
                  Number(menu.level) === 3 &&
                  !menu.parent_id
                ) {
                  return;
                }


                companyMenuIds.add(
                  menuId,
                );

              },
            );

          },
        );


        return {

          totalMenus:
            approvalItems.length,

          supportedMenus:
            supportedMenuIds.size,

          normalMenus:
            Math.max(
              0,
              approvalItems.length -
              supportedMenuIds.size,
            ),

          companyMenus:
            companyMenuIds.size,

          bidangUsahaCount:
            bidangUsahaGroups.length,

        };

      },
      [
        groups,
        companyGroups,
        childrenMap,
        bidangUsahaGroups,
      ],
    );


  /* =====================================================
     TOGGLE GROUP
     
     ACCORDION BEHAVIOR:
     
     - Awal: semua group tertutup.
     - Klik group A: A terbuka.
     - Klik group A lagi: A tertutup.
     - Klik group B saat A terbuka:
         A otomatis tertutup.
         B terbuka.
     
     Hanya SATU group yang boleh terbuka.
  ===================================================== */

  const toggleGroup =
    useCallback(
      (
        key: string,
      ) => {

        setOpenGroup(
          (prev) => {

            const isCurrentlyOpen =
              Boolean(
                prev[key],
              );


            /*
             * Jika group yang sedang terbuka
             * diklik lagi, tutup semuanya.
             */
            if (
              isCurrentlyOpen
            ) {

              return {};

            }


            /*
             * Buka hanya group yang diklik.
             *
             * Semua group lain otomatis false
             * karena state baru hanya berisi key ini.
             */
            return {
              [key]: true,
            };

          },
        );

      },
      [],
    );

  /* =====================================================
     HAS GROUP CHANGES
  ===================================================== */

  const hasGroupChanges =
    useCallback(
      (
        groupKey: string,
      ) => {

        return (
          Object.keys(
            pendingChanges[groupKey] ?? {},
          ).length > 0
        );

      },
      [
        pendingChanges,
      ],
    );


  /* =====================================================
     TOGGLE APPROVAL
  ===================================================== */

  const toggleApproval =
    useCallback(
      (
        groupKey: string,
        menuId: string,
        enabled: boolean,
      ) => {

        const normalizedMenuId =
          String(
            menuId,
          );


        const currentConfig =
          configMap.get(
            normalizedMenuId,
          );


        const currentValue =
          currentConfig?.support_approval === true;


        if (
          currentValue === enabled
        ) {

          setPendingChanges(
            (prev) => {

              const groupChanges =
                {
                  ...(prev[groupKey] ?? {}),
                };


              delete groupChanges[
                normalizedMenuId
              ];


              if (
                Object.keys(
                  groupChanges,
                ).length === 0
              ) {

                const next = {
                  ...prev,
                };


                delete next[groupKey];


                return next;

              }


              return {

                ...prev,

                [groupKey]:
                  groupChanges,

              };

            },
          );


          return;

        }


        setPendingChanges(
          (prev) => ({

            ...prev,

            [groupKey]: {

              ...(prev[groupKey] ?? {}),

              [normalizedMenuId]:
                enabled,

            },

          }),
        );

      },
      [
        configMap,
      ],
    );


  /* =====================================================
     SAVE GROUP
  ===================================================== */

  const saveGroup =
    useCallback(
      async (
        groupKey: string,
      ) => {

        const changes = {
          ...(pendingChanges[groupKey] ?? {}),
        };


        if (
          Object.keys(
            changes,
          ).length === 0
        ) {
          return;
        }


        try {

          setSaving(true);

          setSavingGroupKey(
            groupKey,
          );


          for (
            const [
              menuId,
              enabled,
            ] of Object.entries(
              changes,
            )
          ) {

            setSavingMenuId(
              menuId,
            );


            const result =
              enabled
                ? await enableApproval(
                    menuId,
                  )
                : await disableApproval(
                    menuId,
                  );


            setConfigs(
              (prev) => {

                const exists =
                  prev.some(
                    (item) =>
                      String(
                        item.menu_id,
                      ) ===
                      String(
                        menuId,
                      ),
                  );


                if (
                  !exists
                ) {

                  return [
                    ...prev,
                    result,
                  ];

                }


                return prev.map(
                  (item) =>
                    String(
                      item.menu_id,
                    ) ===
                    String(
                      menuId,
                    )
                      ? result
                      : item,
                );

              },
            );


            setPendingChanges(
              (prev) => {

                const groupChanges =
                  {
                    ...(prev[groupKey] ?? {}),
                  };


                delete groupChanges[
                  menuId
                ];


                if (
                  Object.keys(
                    groupChanges,
                  ).length === 0
                ) {

                  const next = {
                    ...prev,
                  };


                  delete next[groupKey];


                  return next;

                }


                return {

                  ...prev,

                  [groupKey]:
                    groupChanges,

                };

              },
            );

          }

        } catch (error) {

          console.error(
            "SAVE APPROVAL CONFIG ERROR:",
            error,
          );

          throw error;

        } finally {

          setSaving(false);

          setSavingMenuId(
            null,
          );

          setSavingGroupKey(
            null,
          );

        }

      },
      [
        pendingChanges,
      ],
    );


  /* =====================================================
     RETURN
  ===================================================== */

  return {

    loading,

    saving,

    savingMenuId,

    savingGroupKey,

    masterMenus,

    bidangUsaha,

    menuBidangUsaha,

    configs,

    groups,

    summary,

    search,

    setSearch,

    openGroup,

    setOpenGroup,

    pendingChanges,

    hasGroupChanges,

    toggleGroup,

    toggleApproval,

    saveGroup,

    loadData,

  };

}
