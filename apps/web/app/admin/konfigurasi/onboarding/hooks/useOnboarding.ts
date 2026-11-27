//======================================================
// apps\web\app\admin\konfigurasi\onboarding\hooks\useOnboarding.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  CompanyType,
  CompanyTypeOnboarding,
  MenuType,
  UseOnboardingResult,
} from "../types/onboarding.types";

import {
  getCompanyTypes,
  getMasterMenus,
  getConfigurations,
  createConfiguration,
  removeConfigurationStep,
} from "../services/onboarding.service";

export default function useOnboarding(): UseOnboardingResult {

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    companyTypes,
    setCompanyTypes,
  ] = useState<CompanyType[]>([]);

  const [
    masterMenus,
    setMasterMenus,
  ] = useState<MenuType[]>([]);

  const [
    configs,
    setConfigs,
  ] = useState<CompanyTypeOnboarding[]>([]);

  const [
    openCard,
    setOpenCard,
  ] = useState<
    Record<string, boolean>
  >({});


  /* =====================================================
     LOAD DATA
  ===================================================== */

  const loadData =
    useCallback(async () => {

      try {

        setLoading(true);

        const [
          types,
          menus,
          steps,
        ] = await Promise.all([

          getCompanyTypes(),

          getMasterMenus(),

          getConfigurations(),

        ]);

        setCompanyTypes(
          types,
        );

        setMasterMenus(
          menus,
        );


        /* =================================================
           GROUP ONBOARDING STEP
        ================================================= */

        const result =
          new Map<
            string,
            CompanyTypeOnboarding
          >();

        for (
          const step
          of steps
        ) {

          if (
            !step.company_type_kode
          ) {
            continue;
          }

          const companyType =
            types.find(
              (type) =>
                type.kode ===
                step.company_type_kode,
            );

          const menu =
            menus.find(
              (item) =>
                item.id ===
                step.menu_id,
            );

          const parentMenu =
            menu?.parent_id
              ? menus.find(
                  (item) =>
                    item.id ===
                    menu.parent_id,
                )
              : undefined;

          const enrichedStep = {

            ...step,

            menu,

            parent_menu:
              parentMenu,

          };

          const existing =
            result.get(
              step.company_type_kode,
            );

          if (
            existing
          ) {

            existing.steps.push(
              enrichedStep,
            );

          } else {

            result.set(
              step.company_type_kode,
              {

                company_type_kode:
                  step.company_type_kode,

                company_type_nama:
                  companyType?.nama ??
                  step.company_type_kode,

                steps: [
                  enrichedStep,
                ],

              },
            );

          }

        }


        /* =================================================
           SORT STEP
        ================================================= */

        const configsResult =
          Array.from(
            result.values(),
          );

        configsResult.forEach(
          (config) => {

            config.steps.sort(
              (a, b) =>
                (
                  a.order_number ?? 0
                ) -
                (
                  b.order_number ?? 0
                ),
            );

          },
        );


        /* =================================================
           PERTAHANKAN CARD LOKAL
           
           Company Type yang baru ditambahkan
           tetap ada walaupun belum mempunyai
           onboarding step di database.
        ================================================= */

        setConfigs(
          (previousConfigs) => {

            const next =
              new Map(
                configsResult.map(
                  (config) => [

                    config.company_type_kode,

                    config,

                  ],
                ),
              );

            previousConfigs.forEach(
              (config) => {

                if (
                  !next.has(
                    config.company_type_kode,
                  )
                ) {

                  const companyType =
                    types.find(
                      (type) =>
                        type.kode ===
                        config.company_type_kode,
                    );

                  if (
                    companyType?.is_active
                  ) {

                    next.set(
                      config.company_type_kode,
                      config,
                    );

                  }

                }

              },
            );

            return Array.from(
              next.values(),
            );

          },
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


  /* =====================================================
     AVAILABLE COMPANY TYPE
  ===================================================== */

  const availableCompanyTypes =
    useMemo(() => {

      const used =
        new Set(
          configs.map(
            (item) =>
              item.company_type_kode,
          ),
        );

      return companyTypes.filter(
        (item) =>
          item.is_active &&
          !used.has(
            item.kode,
          ),
      );

    }, [
      companyTypes,
      configs,
    ]);


  /* =====================================================
     LEVEL MENU
     
     Semua Menu Level yang mempunyai
     child tetap dikembalikan.
     
     Filtering menu yang sudah digunakan
     dilakukan di OnboardingForm.
  ===================================================== */

  const getLevelMenus =
    useCallback(
      (): MenuType[] => {

        const parentIds =
          new Set(
            masterMenus
              .filter(
                (menu) =>
                  menu.parent_id !==
                  null,
              )
              .map(
                (menu) =>
                  menu.parent_id,
              ),
          );

        return masterMenus
          .filter(
            (menu) =>
              parentIds.has(
                menu.id,
              ),
          )
          .sort(
            (a, b) =>
              (
                a.order_number ?? 0
              ) -
              (
                b.order_number ?? 0
              ),
          );

      },
      [
        masterMenus,
      ],
    );


  /* =====================================================
     CHILD MENU
     
     Semua child tetap dikembalikan.
     
     Filtering child yang sudah dipilih
     dilakukan di OnboardingForm.
  ===================================================== */

  const getChildMenus =
    useCallback(
      (
        parentId: string,
      ): MenuType[] => {

        return masterMenus
          .filter(
            (menu) =>
              menu.parent_id ===
              parentId,
          )
          .sort(
            (a, b) =>
              (
                a.order_number ?? 0
              ) -
              (
                b.order_number ?? 0
              ),
          );

      },
      [
        masterMenus,
      ],
    );


  /* =====================================================
     ADD COMPANY TYPE
  ===================================================== */

  const addCompanyType =
    useCallback(
      (
        companyTypeKode: string,
      ) => {

        const companyType =
          companyTypes.find(
            (item) =>
              item.kode ===
              companyTypeKode,
          );

        if (
          !companyType ||
          !companyType.is_active
        ) {

          return;

        }

        setConfigs(
          (prev) => {

            const exists =
              prev.some(
                (item) =>
                  item.company_type_kode ===
                  companyTypeKode,
              );

            if (
              exists
            ) {

              return prev;

            }

            return [

              ...prev,

              {

                company_type_kode:
                  companyType.kode,

                company_type_nama:
                  companyType.nama,

                steps: [],

              },

            ];

          },
        );

        setOpenCard(
          (prev) => ({

            ...prev,

            [companyTypeKode]:
              true,

          }),
        );

      },
      [
        companyTypes,
      ],
    );


  /* =====================================================
     REMOVE COMPANY TYPE
     
     Menghapus seluruh onboarding step
     milik Company Type.
  ===================================================== */

  const removeCompanyType =
    useCallback(
      async (
        companyTypeKode: string,
      ) => {

        const config =
          configs.find(
            (item) =>
              item.company_type_kode ===
              companyTypeKode,
          );

        if (
          !config ||
          config.steps.length === 0
        ) {

          setConfigs(
            (prev) =>
              prev.filter(
                (item) =>
                  item.company_type_kode !==
                  companyTypeKode,
              ),
          );

          setOpenCard(
            (prev) => {

              const next = {
                ...prev,
              };

              delete next[
                companyTypeKode
              ];

              return next;

            },
          );

          return;

        }

        try {

          setSaving(true);

          for (
            const step
            of config.steps
          ) {

            await removeConfigurationStep(
              step.id,
            );

          }

          setConfigs(
            (prev) =>
              prev.filter(
                (item) =>
                  item.company_type_kode !==
                  companyTypeKode,
              ),
          );

          setOpenCard(
            (prev) => {

              const next = {
                ...prev,
              };

              delete next[
                companyTypeKode
              ];

              return next;

            },
          );

        } finally {

          setSaving(false);

        }

      },
      [
        configs,
      ],
    );


  /* =====================================================
     ADD STEP
     
     POST:
     /onboarding-steps
     
     Satu Menu Level BOLEH mempunyai
     banyak Child Menu.
     
     Yang tidak boleh adalah Child Menu
     yang sama dipilih dua kali pada
     Company Type yang sama.
  ===================================================== */

  const addStep =
    useCallback(
      async (
        companyTypeKode: string,

        parentId: string,

        menuId: string,

        keterangan: string,

        orderNumber: number,
      ) => {

        const config =
          configs.find(
            (item) =>
              item.company_type_kode ===
              companyTypeKode,
          );

        if (!config) {
          return;
        }

        const menu =
          masterMenus.find(
            (item) =>
              item.id ===
              menuId,
          );

        if (!menu) {
          return;
        }


        /* =================================================
           VALIDASI PARENT
        ================================================= */

        if (
          menu.parent_id !==
          parentId
        ) {

          return;

        }


        /* =================================================
           DUPLICATE CHILD
           
           Child yang sama tidak boleh
           ditambahkan dua kali.
        ================================================= */

        const childExists =
          config.steps.some(
            (step) =>
              step.menu_id ===
              menuId,
          );

        if (
          childExists
        ) {

          return;

        }


        /* =================================================
           CREATE
        ================================================= */

        try {

          setSaving(true);

          await createConfiguration({

            menu_id:
              menuId,

            company_type_kode:
              companyTypeKode,

            title:
              menu.label,

            description:
              keterangan.trim() ||
              null,

            order_number:
              Number(
                orderNumber,
              ) || 0,

            is_required:
              true,

            is_active:
              true,

          });


          /* =================================================
             RELOAD DARI DATABASE
          ================================================= */

          await loadData();


          /* =================================================
             CARD TETAP TERBUKA
          ================================================= */

          setOpenCard(
            (prev) => ({

              ...prev,

              [companyTypeKode]:
                true,

            }),
          );

        } finally {

          setSaving(false);

        }

      },
      [
        configs,
        masterMenus,
        loadData,
      ],
    );


  /* =====================================================
     REMOVE STEP
  ===================================================== */

  const removeStep =
    useCallback(
      async (
        companyTypeKode: string,

        menuId: string,
      ) => {

        const config =
          configs.find(
            (item) =>
              item.company_type_kode ===
              companyTypeKode,
          );

        const step =
          config?.steps.find(
            (item) =>
              item.menu_id ===
              menuId,
          );

        if (!step) {
          return;
        }

        try {

          setSaving(true);

          await removeConfigurationStep(
            step.id,
          );

          await loadData();

          setOpenCard(
            (prev) => ({

              ...prev,

              [companyTypeKode]:
                true,

            }),
          );

        } finally {

          setSaving(false);

        }

      },
      [
        configs,
        loadData,
      ],
    );


  /* =====================================================
     SAVE CONFIG
     
     Step sudah disimpan langsung
     melalui addStep().
     
     Fungsi dipertahankan agar
     OnboardingCard tetap kompatibel.
  ===================================================== */

  const saveConfig =
    useCallback(
      async (
        companyTypeKode: string,
      ) => {

        try {

          setSaving(true);

          await loadData();

          setOpenCard(
            (prev) => ({

              ...prev,

              [companyTypeKode]:
                true,

            }),
          );

        } finally {

          setSaving(false);

        }

      },
      [
        loadData,
      ],
    );


  /* =====================================================
     RETURN
  ===================================================== */

  return {

    loading,

    saving,

    companyTypes,

    masterMenus,

    configs,

    availableCompanyTypes,

    openCard,

    setOpenCard,

    loadData,

    addCompanyType,

    removeCompanyType,

    addStep,

    removeStep,

    saveConfig,

    getLevelMenus,

    getChildMenus,

  };

}