//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\tambah\page.tsx
//===================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  Plus,
  Save,
  Wallet,
  ChevronRight,
} from "lucide-react";

import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import useDashboard from "@/app/dashboard/_core/useDashboard";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import BudgetActionDialog, { type BudgetDialogKind } from "../components/BudgetActionDialog";
import RevisionItemRow from "../components/RevisionItemRow";

/* =====================================================
   TYPES
===================================================== */

type AccountingPeriod = {
  id: string;
  year: number;
  month: number;
  label: string;
  status: "open" | "closed" | "prepared";
};

type ExpenseCategory = {
  id: string;
  name: string;
  description?: string | null;
  note?: string | null;
};

type ExpenseType = {
  id: string;
  name: string;
  description?: string;
};

type BudgetType = {
  expense_type_id: string;
  name: string;
  description: string;
  nominal: number;
  note: string;
};

type BudgetGroup = {
  category_id: string;
  types: BudgetType[];
};

type Entity = {
  id: string;
  name: string;
  company_unit_uuid: string | null;
};

type BudgetPayloadAllocation = {
  name: string;
  company_unit_uuid: string | null;
  items: {
    expense_category_id: string;
    expense_type_id: string;
    budget_amount: number;
    description: string | null;
  }[];
};

const allocationEntityKey = (name?: string | null, unitId?: string | null) =>
  unitId ? `unit:${unitId}` : `named:${String(name ?? "").trim().toLocaleLowerCase("id-ID")}`;

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (value: number) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

const parseNumber = (value: string) =>
  Number(value.replace(/\D/g, "")) || 0;

/* =====================================================
   PAGE
===================================================== */

export default function TambahAnggaranPage() {
  const router = useRouter();

  const {
    company,
    units,
  } = useDashboard();

  /* =====================================================
     BASE ENTITIES
     
     Sumber:
     - Company dari DashboardContext
     - Unit dari DashboardContext
     
     Tidak ada hardcode nama company.
  ===================================================== */

  const baseEntities = useMemo<Entity[]>(
    () => [
      {
        id: "company",
        name:
          company?.company_name ??
          "Company",
        company_unit_uuid: null,
      },

      ...units.map(
        (unit) => ({
          id: unit.id,
          name: unit.nama_unit,
          company_unit_uuid:
            unit.id,
        }),
      ),
    ],
    [
      company,
      units,
    ],
  );

  const [loading, setLoading] =
    useState(false);

  const [actionDialog, setActionDialog] = useState<{
    kind: BudgetDialogKind;
    title: string;
    description: string;
    confirmLabel?: string;
  } | null>(null);

  const [dialogIntent, setDialogIntent] = useState<"save" | "cancel" | "notice">("notice");

  const [pendingCategoryRemoval, setPendingCategoryRemoval] = useState<{ entityId: string; categoryId: string } | null>(null);

  const [initialLoading, setInitialLoading] =
    useState(true);

  const [periods, setPeriods] =
    useState<AccountingPeriod[]>([]);

  const [budgets, setBudgets] =
    useState<any[]>([]);

  const [editingBudgetId, setEditingBudgetId] =
    useState<string | null>(null);
  const [savedRevisionBudgetId, setSavedRevisionBudgetId] = useState<string | null>(null);

  const [categories, setCategories] =
    useState<ExpenseCategory[]>([]);

  /* =====================================================
     CUSTOM ENTITIES
  ===================================================== */

  const [
    customEntities,
    setCustomEntities,
  ] = useState<Entity[]>([]);

  /* =====================================================
     ALL ENTITIES
  ===================================================== */

  const entities = useMemo<Entity[]>(
    () => [
      ...baseEntities,
      ...customEntities,
    ],
    [
      baseEntities,
      customEntities,
    ],
  );

  const [typesMap, setTypesMap] =
    useState<
      Record<string, ExpenseType[]>
    >({});

  const [groupsByEntity, setGroupsByEntity] =
    useState<
      Record<string, BudgetGroup[]>
    >({});

  const [selectedPeriod, setSelectedPeriod] =
    useState<AccountingPeriod | null>(null);

  const [selectedEntity, setSelectedEntity] =
    useState("all");

  const [copySource, setCopySource] =
    useState("");

  const [customName, setCustomName] =
    useState("");

  const [budgetName, setBudgetName] =
    useState("");

  const [openEntities, setOpenEntities] =
    useState<Record<string, boolean>>({});

  const [openGroups, setOpenGroups] =
    useState<Record<string, boolean>>({});

  const [
    openAddCategory,
    setOpenAddCategory,
  ] = useState<Record<string, boolean>>({});

  /* =====================================================
     LOAD INITIAL DATA
  ===================================================== */

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const [
          periodResponse,
          budgetResponse,
          categoryResponse,
        ] = await Promise.all([
          axios.get(
            "/pengaturan/periode",
          ),

          axios.get(
            "/company/accounting/budgets",
          ),

          axios.get(
            "/company/accounting/expense-categories",
          ),
        ]);

        if (!mounted) {
          return;
        }

        /* =================================================
           PERIOD
        ================================================= */

        const periodData =
          Array.isArray(
            periodResponse.data,
          )
            ? periodResponse.data
            : periodResponse.data?.data ??
              [];

        const normalizedPeriods =
          periodData.map(
            (period: any) => ({
              ...period,

              label:
                period.label ??
                `${new Date(
                  period.year,
                  period.month - 1,
                ).toLocaleString(
                  "id-ID",
                  {
                    month: "long",
                  },
                )} ${period.year}`,
            }),
          );

        setPeriods(
          normalizedPeriods,
        );

        const openPeriod =
          normalizedPeriods.find(
            (
              period: AccountingPeriod,
            ) =>
              period.status ===
              "open",
          );

        setSelectedPeriod(
          openPeriod ??
            normalizedPeriods[0] ??
            null,
        );

        /* =================================================
           BUDGETS
        ================================================= */

        const loadedBudgets = Array.isArray(budgetResponse.data)
          ? budgetResponse.data
          : budgetResponse.data?.data ?? [];
        setBudgets(loadedBudgets);

        const requestedBudgetId = new URLSearchParams(window.location.search).get("budgetId");
        const draftToEdit = loadedBudgets.find((budget: any) =>
          budget.id === requestedBudgetId &&
          budget.status === "draft" &&
          !budget.is_revision,
        );
        setEditingBudgetId(draftToEdit?.id ?? null);

        /* =================================================
           INITIAL ENTITY STATE
        ================================================= */

        const initialGroups: Record<
          string,
          BudgetGroup[]
        > = {};

        const initialOpen: Record<
          string,
          boolean
        > = {};

        const initialAddCategoryOpen: Record<
          string,
          boolean
        > = {};

        baseEntities.forEach(
          (entity) => {
            initialGroups[
              entity.id
            ] = [];

            initialOpen[
              entity.id
            ] = false;

            initialAddCategoryOpen[
              entity.id
            ] = false;
          },
        );

        if (draftToEdit) {
          const knownEntityIds = new Set(baseEntities.map((entity) => entity.id));
          const extras: Entity[] = [];
          const draftGroups: Record<string, BudgetGroup[]> = { ...initialGroups };
          const draftOpen: Record<string, boolean> = { ...initialOpen };

          for (const allocation of draftToEdit.allocations ?? []) {
            const entityId = allocation.company_unit_uuid ?? "company";
            if (entityId !== "company" && !knownEntityIds.has(entityId) && !extras.some((entity) => entity.id === entityId)) {
              extras.push({
                id: entityId,
                name: allocation.name || "Alokasi Custom",
                company_unit_uuid: entityId,
              });
            }

            draftOpen[entityId] = true;
            const byCategory = new Map<string, BudgetGroup>();
            for (const item of allocation.items ?? []) {
              const categoryId = String(item.expense_category_id ?? "");
              if (!categoryId) continue;
              let group = byCategory.get(categoryId);
              if (!group) {
                group = { category_id: categoryId, types: [] };
                byCategory.set(categoryId, group);
              }
              group.types.push({
                expense_type_id: String(item.expense_type_id ?? ""),
                name: String(item.expense_type_name ?? "Jenis Pengeluaran"),
                description: String(item.expense_type_description ?? ""),
                nominal: Number(item.budget_amount ?? 0),
                note: String(item.note ?? ""),
              });
            }
            draftGroups[entityId] = [...byCategory.values()];
          }

          setCustomEntities(extras);
          setGroupsByEntity(draftGroups);
          setOpenEntities(draftOpen);
          setBudgetName(String(draftToEdit.name ?? ""));
          const matchingPeriod = normalizedPeriods.find((period: AccountingPeriod) =>
            Number(period.year) === Number(draftToEdit.period_year) &&
            Number(period.month) === Number(draftToEdit.period_month),
          );
          if (matchingPeriod) setSelectedPeriod(matchingPeriod);
        } else {
          setCustomEntities([]);
          setGroupsByEntity(initialGroups);
          setOpenEntities(initialOpen);
        }

        setOpenEntities(
          initialOpen,
        );

        setOpenAddCategory(
          initialAddCategoryOpen,
        );

        /* =================================================
           CATEGORIES
        ================================================= */

        setCategories(
          Array.isArray(
            categoryResponse.data,
          )
            ? categoryResponse.data
            : categoryResponse.data
                ?.data ?? [],
        );
      } catch (error) {
        console.error(
          "LOAD TAMBAH ANGGARAN ERROR",
          error,
        );

        setDialogIntent("notice");
        setActionDialog({ kind: "error", title: "Data anggaran gagal dimuat", description: "Periode, kategori, atau data anggaran belum dapat dimuat. Muat ulang halaman untuk mencoba kembali." });
      } finally {
        if (mounted) {
          setInitialLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [baseEntities]);

  /* =====================================================
     TOTAL
  ===================================================== */

  const entityTotals = useMemo(() => {
    const result: Record<
      string,
      number
    > = {};

    entities.forEach(
      (entity) => {
        result[entity.id] =
          (
            groupsByEntity[
              entity.id
            ] ?? []
          ).reduce(
            (
              groupTotal,
              group,
            ) =>
              groupTotal +
              group.types.reduce(
                (
                  typeTotal,
                  type,
                ) =>
                  typeTotal +
                  Number(
                    type.nominal ||
                      0,
                  ),
                0,
              ),
            0,
          );
      },
    );

    return result;
  }, [
    entities,
    groupsByEntity,
  ]);

  const grandTotal =
    Object.values(
      entityTotals,
    ).reduce(
      (
        sum,
        value,
      ) =>
        sum + value,
      0,
    );

  /* =====================================================
     ENTITY HAS VALUE
  ===================================================== */

  const entityHasValue = (
    entityId: string,
  ) => {
    return (
      (entityTotals[
        entityId
      ] ?? 0) > 0
    );
  };

  /* =====================================================
     EXISTING ENTITY IDS
     
     Menentukan entity mana yang SUDAH memiliki
     anggaran pada periode yang dipilih.

     Company:
       company_unit_uuid = null
       -> disimpan sebagai "company"

     Unit:
       company_unit_uuid = UUID unit
       -> menggunakan UUID tersebut
  ===================================================== */

  const existingEntityIdsForPeriod =
    useMemo(() => {
      if (!selectedPeriod) {
        return new Set<string>();
      }

      const existingIds =
        new Set<string>();

      budgets.forEach(
        (budget: any) => {

          const status =
            String(
              budget.status ?? "",
            ).toLowerCase();

          if (budget.id === editingBudgetId) return;
          if (
            status !== "draft" &&
            status !== "active" &&
            status !== "prepared"
          ) {
            return;
          }

          const samePeriod =
            budget.accounting_period_id ===
              selectedPeriod.id ||
            (
              Number(
                budget.period_year,
              ) ===
                Number(
                  selectedPeriod.year,
                ) &&
              Number(
                budget.period_month,
              ) ===
                Number(
                  selectedPeriod.month,
                )
            );

          if (!samePeriod) {
            return;
          }

          const allocations =
            Array.isArray(
              budget.allocations,
            )
              ? budget.allocations
              : [];

          allocations.forEach(
            (
              allocation: any,
            ) => {

              existingIds.add(
                allocationEntityKey(
                  allocation.name,
                  allocation.company_unit_uuid,
                ),
              );
            },
          );
        },
      );

      return existingIds;
    }, [
      budgets,
      selectedPeriod,
      editingBudgetId,
    ]);

  const existingDraftsForPeriod = useMemo(() => {
    if (!selectedPeriod) return [];
    return budgets.filter((budget: any) => {
      if (budget.id === editingBudgetId || budget.status !== "draft" || budget.is_revision) return false;
      return Number(budget.period_year) === Number(selectedPeriod.year) &&
        Number(budget.period_month) === Number(selectedPeriod.month);
    });
  }, [budgets, selectedPeriod, editingBudgetId]);

  const activeBudgetForPeriod = useMemo(() => {
    if (!selectedPeriod) return null;
    return budgets.find((budget: any) =>
      budget.status === "active" &&
      (budget.accounting_period_id === selectedPeriod.id ||
        (Number(budget.period_year) === Number(selectedPeriod.year) &&
          Number(budget.period_month) === Number(selectedPeriod.month))),
    ) ?? null;
  }, [budgets, selectedPeriod]);

  const pendingRevisionForPeriod = useMemo(() => {
    if (!selectedPeriod) return null;
    return budgets.find((budget: any) =>
      budget.status === "draft" &&
      budget.is_revision &&
      budget.approval_status === "pending" &&
      Number(budget.period_year) === Number(selectedPeriod.year) &&
      Number(budget.period_month) === Number(selectedPeriod.month),
    ) ?? null;
  }, [budgets, selectedPeriod]);

  /* =====================================================
     AVAILABLE ENTITIES
     
     HANYA entity yang BELUM memiliki anggaran
     pada periode terpilih.
  ===================================================== */

  const availableEntities =
    useMemo(
      () =>
        entities.filter(
          (entity) =>
            !existingEntityIdsForPeriod.has(
              allocationEntityKey(entity.name, entity.company_unit_uuid),
            ),
        ),
      [
        entities,
        existingEntityIdsForPeriod,
      ],
    );

  /* =====================================================
     VISIBLE ENTITIES
     
     Yang ditampilkan di daftar utama juga hanya
     entity yang masih boleh dibuatkan anggaran.
  ===================================================== */

  const getVisibleEntities =
    () => {
      if (
        selectedEntity ===
        "all"
      ) {
        return availableEntities;
      }

      return availableEntities.filter(
        (entity) =>
          entity.id ===
            selectedEntity ||
          entityHasValue(
            entity.id,
          ),
      );
    };

  /* =====================================================
     RESET SELECTED ENTITY
     
     Jika user memilih periode lain dan entity yang
     sebelumnya dipilih ternyata sudah memiliki
     anggaran pada periode baru, kembali ke "all".
  ===================================================== */

  useEffect(() => {
    if (
      selectedEntity ===
      "custom"
    ) {
      return;
    }

    if (
      selectedEntity !==
        "all" &&
      !availableEntities.some(
        (entity) =>
          entity.id ===
          selectedEntity,
      )
    ) {
      setSelectedEntity(
        "all",
      );
    }
  }, [
    selectedEntity,
    availableEntities,
  ]);

  /* =====================================================
     ADD CATEGORY FORM
  ===================================================== */

  const toggleAddCategory = (
    entityId: string,
  ) => {
    setOpenAddCategory(
      (previous) => ({
        ...previous,

        [entityId]:
          !previous[
            entityId
          ],
      }),
    );
  };

  /* =====================================================
     ADD CATEGORY
  ===================================================== */

  const addCategory = async (
    entityId: string,
    categoryId: string,
  ) => {
    if (!categoryId) {
      return;
    }

    if (
      categoryId ===
      "__new_category__"
    ) {
      router.push(
        "/dashboard/keuangan/pengaturan/expense-categories",
      );

      return;
    }

    const currentGroups =
      groupsByEntity[
        entityId
      ] ?? [];

    if (
      currentGroups.some(
        (group) =>
          group.category_id ===
          categoryId,
      )
    ) {
      return;
    }

    try {
      let types =
        typesMap[
          categoryId
        ];

      if (!types) {
        const response =
          await axios.get(
            "/company/accounting/expense-types",
            {
              params: {
                expense_category_id:
                  categoryId,
              },
            },
          );

        types =
          response.data?.data ??
          response.data ??
          [];

        setTypesMap(
          (previous) => ({
            ...previous,

            [categoryId]:
              types ?? [],
          }),
        );
      }

      const newGroup: BudgetGroup =
        {
          category_id:
            categoryId,

          types: (
            types ?? []
          ).map(
            (type) => ({
              expense_type_id:
                type.id,

              name:
                type.name,

              description:
                type.description ??
                "",

              nominal: 0,

              note: "",
            }),
          ),
        };

      setGroupsByEntity(
        (previous) => ({
          ...previous,

          [entityId]: [
            ...(previous[
              entityId
            ] ?? []),

            newGroup,
          ],
        }),
      );

      setOpenEntities(
        (previous) => ({
          ...previous,

          [entityId]:
            true,
        }),
      );

      setOpenGroups(
        (previous) => ({
          ...previous,

          [`${entityId}_${categoryId}`]:
            true,
        }),
      );

      setOpenAddCategory(
        (previous) => ({
          ...previous,

          [entityId]:
            false,
        }),
      );
    } catch (error) {
      console.error(
        "ADD CATEGORY ERROR",
        error,
      );

      setDialogIntent("notice");
      setActionDialog({ kind: "error", title: "Jenis pengeluaran gagal dimuat", description: "Daftar jenis untuk kategori ini belum dapat dimuat. Silakan coba lagi." });
    }
  };

  /* =====================================================
     UPDATE TYPE
  ===================================================== */

  const updateType = (
    entityId: string,
    categoryId: string,
    typeId: string,
    patch: Partial<{
      nominal: number;
      note: string;
    }>,
  ) => {
    setGroupsByEntity(
      (previous) => ({
        ...previous,

        [entityId]: (
          previous[
            entityId
          ] ?? []
        ).map(
          (group) => {
            if (
              group.category_id !==
              categoryId
            ) {
              return group;
            }

            return {
              ...group,

              types:
                group.types.map(
                  (type) =>
                    type.expense_type_id ===
                    typeId
                      ? {
                          ...type,
                          ...patch,
                        }
                      : type,
                ),
            };
          },
        ),
      }),
    );
  };

  /* =====================================================
     REMOVE CATEGORY
  ===================================================== */

  const removeCategory = (
    entityId: string,
    categoryId: string,
  ) => {
    setGroupsByEntity(
      (previous) => ({
        ...previous,

        [entityId]: (
          previous[
            entityId
          ] ?? []
        ).filter(
          (group) =>
            group.category_id !==
            categoryId,
        ),
      }),
    );

    setOpenGroups(
      (previous) => {
        const updated = {
          ...previous,
        };

        delete updated[
          `${entityId}_${categoryId}`
        ];

        return updated;
      },
    );
  };

  /* =====================================================
     CUSTOM ENTITY
  ===================================================== */

  const addCustomEntity = () => {
    const name =
      customName.trim();

    if (!name) {
      return;
    }

    const id =
      `custom_${Date.now()}`;

    const entity: Entity = {
      id,
      name,
      company_unit_uuid:
        null,
    };

    setCustomEntities(
      (previous) => [
        ...previous,
        entity,
      ],
    );

    setGroupsByEntity(
      (previous) => ({
        ...previous,

        [id]: [],
      }),
    );

    setOpenEntities(
      (previous) => ({
        ...previous,

        [id]: true,
      }),
    );

    setOpenAddCategory(
      (previous) => ({
        ...previous,

        [id]: false,
      }),
    );

    setSelectedEntity(id);
    setCustomName("");
  };

  /* =====================================================
     COPY TEMPLATE
  ===================================================== */

  const handleCopySource = async (
    value: string,
  ) => {
    setCopySource(value);

    if (!value) {
      return;
    }

    try {
      const response =
        await axios.get(
          `/company/accounting/budgets/${value}/template`,
        );

      const allocations =
        response.data
          ?.allocations ??
        [];

      const copiedGroups: Record<
        string,
        BudgetGroup[]
      > = {};

      const newEntities: Entity[] =
        [];

      allocations.forEach(
        (
          allocation: any,
        ) => {
          let entityId =
            allocation.company_unit_uuid;

          if (!entityId) {
            const existing =
              entities.find(
                (entity) =>
                  entity.name ===
                  allocation.name,
              );

            if (existing) {
              entityId =
                existing.id;
            } else {
              entityId =
                `custom_${Date.now()}_${Math.random()
                  .toString(36)
                  .slice(2, 7)}`;

              newEntities.push({
                id: entityId,

                name:
                  allocation.name,

                company_unit_uuid:
                  null,
              });
            }

            /*
             * Allocation tanpa company_unit_uuid
             * berarti company.
             *
             * Hanya gunakan company jika memang
             * allocation tersebut merepresentasikan
             * company.
             */
          }

          if (
            !copiedGroups[
              entityId
            ]
          ) {
            copiedGroups[
              entityId
            ] = [];
          }

          allocation.items?.forEach(
            (
              item: any,
            ) => {
              let group =
                copiedGroups[
                  entityId
                ].find(
                  (entry) =>
                    entry.category_id ===
                    item.expense_category_id,
                );

              if (!group) {
                group = {
                  category_id:
                    item.expense_category_id,

                  types: [],
                };

                copiedGroups[
                  entityId
                ].push(group);
              }

              const existingType =
                typesMap[
                  item.expense_category_id
                ]?.find(
                  (type) =>
                    type.id ===
                    item.expense_type_id,
                );

              group.types.push({
                expense_type_id:
                  item.expense_type_id,

                name:
                  item.expense_type_name ??
                  existingType?.name ??
                  "",

                description:
                  existingType?.description ??
                  "",

                nominal:
                  Number(
                    item.budget_amount ??
                      0,
                  ),

                note:
                  item.description ??
                  item.note ??
                  "",
              });
            },
          );
        },
      );

      if (
        newEntities.length
      ) {
        setCustomEntities(
          (previous) => [
            ...previous,
            ...newEntities,
          ],
        );

        setOpenAddCategory(
          (previous) => {
            const updated = {
              ...previous,
            };

            newEntities.forEach(
              (entity) => {
                updated[
                  entity.id
                ] = false;
              },
            );

            return updated;
          },
        );
      }

      setGroupsByEntity(
        (previous) => ({
          ...previous,
          ...copiedGroups,
        }),
      );

      setOpenEntities(
        (previous) => {
          const updated = {
            ...previous,
          };

          Object.keys(
            copiedGroups,
          ).forEach(
            (entityId) => {
              updated[
                entityId
              ] = true;
            },
          );

          return updated;
        },
      );
    } catch (error) {
      console.error(
        "COPY BUDGET ERROR",
        error,
      );

      setDialogIntent("notice");
      setActionDialog({ kind: "error", title: "Template anggaran gagal dimuat", description: "Anggaran sumber belum dapat disalin. Silakan coba lagi." });
    }
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const requestCancel = () => {
    if (grandTotal <= 0 && !budgetName.trim()) {
      router.replace("/dashboard/keuangan/anggaran");
      return;
    }
    setDialogIntent("cancel");
    setActionDialog({
      kind: "warning",
      title: "Batalkan penyusunan anggaran?",
      description: "Perubahan yang belum disimpan akan dibuang. Anggaran yang sudah disimpan sebagai draft tetap aman.",
      confirmLabel: "Ya, batalkan",
    });
  };

  const handleSubmit = () => {
    if (
      loading ||
      !selectedPeriod
    ) {
      return;
    }

    const allocations = entities.reduce<BudgetPayloadAllocation[]>((result, entity) => {
      if (existingEntityIdsForPeriod.has(allocationEntityKey(entity.name, entity.company_unit_uuid))) return result;
      const groups = groupsByEntity[entity.id] ?? [];
      const items = groups.flatMap((group) => group.types
        .filter((type) => Number(type.nominal) > 0)
        .map((type) => ({
          expense_category_id: group.category_id,
          expense_type_id: type.expense_type_id,
          budget_amount: Number(type.nominal),
          description: type.note?.trim() || null,
        })));
      if (items.length) result.push({
        name: entity.name,
        company_unit_uuid: entity.company_unit_uuid,
        items,
      });
      return result;
    }, []);

    if (
      !allocations.length
    ) {
      setDialogIntent("notice");
      setActionDialog({ kind: "warning", title: "Rincian anggaran belum diisi", description: "Tambahkan minimal satu alokasi dengan nilai anggaran sebelum menyimpan draft." });
      return;
    }

    setDialogIntent("save");
    setActionDialog({
      kind: "confirm",
      title: editingBudgetId
        ? "Simpan perubahan Draft?"
        : activeBudgetForPeriod
          ? pendingRevisionForPeriod
            ? "Tambahkan alokasi ke revisi yang menunggu?"
            : "Tambahkan alokasi ke periode aktif?"
          : "Simpan sebagai Draft?",
      description: editingBudgetId
        ? "Perubahan akan disimpan pada Draft yang sama untuk periode ini."
        : activeBudgetForPeriod
          ? pendingRevisionForPeriod
            ? "Alokasi baru akan digabung ke Draft Revisi yang sama. Pengajuan approval yang sedang menunggu akan memuat rincian terbaru ini. Anggaran aktif tetap berlaku sampai revisi disetujui."
            : "Alokasi baru akan digabung ke Draft Revisi periode ini. Setelah diajukan dan disetujui, seluruh alokasi tetap berada dalam satu periode anggaran."
          : "Anggaran akan disimpan sebagai Draft. Anda dapat meninjau detailnya dan memfinalisasi setelah semuanya siap.",
      confirmLabel: editingBudgetId
        ? "Simpan Perubahan"
        : activeBudgetForPeriod
          ? pendingRevisionForPeriod
            ? "Tambahkan ke Revisi Menunggu"
            : "Simpan Draft Revisi"
          : "Simpan Draft",
    });
  };

  const handleConfirmAction = async () => {
    if (dialogIntent === "cancel") {
      setActionDialog(null);
      router.replace("/dashboard/keuangan/anggaran");
      return;
    }
    if (dialogIntent !== "save" || loading || !selectedPeriod) return;

    const allocations = entities.reduce<BudgetPayloadAllocation[]>((result, entity) => {
      if (existingEntityIdsForPeriod.has(allocationEntityKey(entity.name, entity.company_unit_uuid))) return result;
      const groups = groupsByEntity[entity.id] ?? [];
      const items = groups.flatMap((group) => group.types
        .filter((type) => Number(type.nominal) > 0)
        .map((type) => ({
          expense_category_id: group.category_id,
          expense_type_id: type.expense_type_id,
          budget_amount: Number(type.nominal),
          description: type.note?.trim() || null,
        })));
      if (items.length) result.push({
        name: entity.name,
        company_unit_uuid: entity.company_unit_uuid,
        items,
      });
      return result;
    }, []);

    setLoading(true);

    let createdBudgetId: string | null = null;
    let createdAsRevision = false;
    try {
      const payload = {
          name:
            budgetName.trim() ||
            `Anggaran ${selectedPeriod.label}`,

          accounting_period_id:
            selectedPeriod.id,

          allocations,
        };
      if (editingBudgetId) {
        await axios.put(`/company/accounting/budgets/${editingBudgetId}`, payload);
      } else {
        const response = await axios.post("/company/accounting/budgets", payload);
        const saved = response.data?.data ?? response.data;
        createdAsRevision = Boolean(saved?.is_revision || saved?.isRevision);
        createdBudgetId = createdAsRevision && saved?.id ? String(saved.id) : null;
        setSavedRevisionBudgetId(createdBudgetId);
      }

      const isRevision = createdAsRevision || Boolean(activeBudgetForPeriod);
      setDialogIntent("notice");
      setActionDialog({
        kind: "success",
        title: editingBudgetId
          ? "Draft anggaran diperbarui"
          : isRevision
            ? "Draft alokasi tambahan tersimpan"
            : "Draft anggaran tersimpan",
        description: editingBudgetId
          ? "Perubahan telah tersimpan pada Draft yang sama. Buka detail untuk meninjau dan mengajukannya untuk persetujuan."
          : isRevision
            ? pendingRevisionForPeriod
              ? "Alokasi baru telah digabung ke Draft Revisi yang sedang menunggu. Pengajuan approval yang sama akan meninjau rincian terbaru; anggaran aktif tetap berlaku sampai revisi disetujui."
              : "Alokasi baru sudah digabung dengan alokasi aktif dalam satu Draft Revisi. Buka detail untuk mengajukan approval; anggaran aktif tetap berlaku sampai revisi disetujui."
            : "Anggaran tersimpan sebagai Draft. Buka detailnya dari daftar anggaran untuk meninjau dan mengajukannya untuk persetujuan.",
      });
    } catch (error: any) {
      console.error(
        "SAVE BUDGET ERROR",
        error,
      );

      setDialogIntent("notice");
      setActionDialog({ kind: "error", title: "Draft gagal disimpan", description: error?.response?.data?.message || "Anggaran belum dapat disimpan. Silakan coba lagi." });
    } finally {
      setLoading(false);
    }
  };

  const closeActionDialog = () => {
    const saved = actionDialog?.kind === "success";
    setActionDialog(null);
    if (saved && savedRevisionBudgetId) {
      router.replace(`/dashboard/keuangan/anggaran/${savedRevisionBudgetId}`);
      return;
    }
    if (saved) router.replace("/dashboard/keuangan/anggaran");
  };

  /* =====================================================
     RENDER
  ===================================================== */
  return (
    <div
      className="
        space-y-6
        px-2
        pb-32
        text-[var(--fg)]
      "
    >
      {/* HEADER */}

      <PageHeader
        title={editingBudgetId ? "Ubah Draft Anggaran" : "Tambah Anggaran"}
        subtitle={editingBudgetId ? "Perbarui Draft pada periode yang sama sebelum diajukan untuk persetujuan." : "Susun anggaran berdasarkan periode dan alokasi"}
        icon={
          <Wallet size={23} />
        }
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={requestCancel}>Kembali</ActionButton>}
      />

      {/* SUMMARY */}

      <div className="relative">
        <IconAction
          variant="custom"
          icon={<ChevronLeft size={18} />}
          title="Geser ringkasan ke kiri"
          onClick={() =>
            document
              .getElementById(
                "budget-summary-scroll",
              )
              ?.scrollBy({
                left: -320,
                behavior: "smooth",
              })
          }
          className="
            absolute
            left-0
            top-1/2
            z-10
            hidden
            h-9
            w-9
            -translate-y-1/2
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            text-[var(--text-soft)]
            shadow-lg
            md:flex
          "
        />

        <IconAction
          variant="custom"
          icon={<ChevronRight size={18} />}
          title="Geser ringkasan ke kanan"
          onClick={() =>
            document
              .getElementById(
                "budget-summary-scroll",
              )
              ?.scrollBy({
                left: 320,
                behavior: "smooth",
              })
          }
          className="
            absolute
            right-0
            top-1/2
            z-10
            hidden
            h-9
            w-9
            -translate-y-1/2
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            text-[var(--text-soft)]
            shadow-lg
            md:flex
          "
        />

        <div
          id="budget-summary-scroll"
          className="
            flex
            gap-4
            overflow-x-auto
            scroll-smooth
            px-1
            pb-2
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
          "
        >
          <div className="min-w-[280px]">
            <SummaryCard
              title="Periode"
              value={
                selectedPeriod?.label ??
                "-"
              }
              icon={Calendar}
              accent="cyan"
            />
          </div>

          <div className="min-w-[280px]">
            <SummaryCard
              title="Grand Total"
              value={formatRupiah(
                grandTotal,
              )}
              icon={Wallet}
              accent="emerald"
            />
          </div>

          {entities
            .filter(
              (entity) =>
                entityHasValue(
                  entity.id,
                ),
            )
            .map((entity) => (
              <div
                key={entity.id}
                className="min-w-[280px]"
              >
                <SummaryCard
                  title={entity.name}
                  value={formatRupiah(
                    entityTotals[
                      entity.id
                    ] ?? 0,
                  )}
                  icon={Wallet}
                  accent="emerald"
                />
              </div>
            ))}
        </div>
      </div>

      {/* CONFIGURATION */}

      <GlassCard className="space-y-6">
        <div
          className="
            grid
            gap-5
            md:grid-cols-3
          "
        >
          <SearchableSelect
            label="Periode Anggaran"
            value={
              selectedPeriod?.id ??
              ""
            }
            onChange={(value) =>
              setSelectedPeriod(
                periods.find(
                  (period) =>
                    period.id ===
                    value,
                ) ?? null,
              )
            }
            options={periods.map(
              (period) => ({
                label:
                  period.label,
                value:
                  period.id,
              }),
            )}
            disabled={Boolean(editingBudgetId)}
          />

          <SearchableSelect
            label="Salin dari Anggaran"
            value={copySource}
            onChange={(value) =>
              handleCopySource(
                String(value),
              )
            }
            options={[
              {
                label:
                  "Tidak menyalin",
                value: "",
              },

              ...budgets.map(
                (budget) => ({
                  label: `${budget.name} (${budget.period_month}/${budget.period_year})`,
                  value:
                    budget.id,
                }),
              ),
            ]}
            disabled={Boolean(editingBudgetId)}
          />

          <SearchableSelect
            label="Tampilkan Alokasi"
            value={selectedEntity}
            onChange={(value) =>
              setSelectedEntity(
                String(value),
              )
            }
            options={[
              {
                label:
                  "Tampilkan Semua",
                value: "all",
              },

              {
                label:
                  "Tambah Alokasi Custom",
                value: "custom",
              },

              ...availableEntities.map(
                (entity) => ({
                  label:
                    entity.name,
                  value:
                    entity.id,
                }),
              ),
            ]}
          />
        </div>

        {/* CUSTOM ENTITY */}

        {selectedEntity ===
          "custom" && (
          <div
            className="
              grid
              gap-4
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
              md:grid-cols-[1fr_auto]
              md:items-end
            "
          >
            <TextInput
              label="Nama Alokasi Custom"
              value={customName}
              onChange={(value) =>
                setCustomName(
                  String(value),
                )
              }
            />

            <ActionButton
              variant="secondary"
              icon={Plus}
              onClick={
                addCustomEntity
              }
            >
              Tambah Alokasi
            </ActionButton>
          </div>
        )}

        {/* BUDGET NAME */}

        <div
          className="
            border-t
            border-[var(--border-soft)]
            pt-5
          "
        >
          <TextInput
            label="Nama Anggaran"
            value={budgetName}
            onChange={(value) =>
              setBudgetName(
                String(value),
              )
            }
            placeholder={
              selectedPeriod
                ? `Anggaran ${selectedPeriod.label}`
                : "Nama anggaran"
            }
          />
        </div>
      </GlassCard>

      {!editingBudgetId && existingDraftsForPeriod.length > 0 && (
        <GlassCard className="space-y-3 border-[var(--warning)]/25 bg-[var(--warning)]/5">
          <div>
            <p className="text-sm font-semibold text-[var(--fg)]">Draft sudah tersedia untuk periode ini</p>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Gunakan Draft periode ini agar seluruh alokasi Company, Company Unit, dan Custom tetap tersusun dalam satu anggaran.</p>
          </div>
          <div className="space-y-2">
            {existingDraftsForPeriod.map((draft: any) => (
              <div key={draft.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--fg)]">{draft.name || "Draft Anggaran"}</p>
                  <p className="text-[10px] text-[var(--text-soft)]">{(draft.allocations ?? []).map((allocation: any) => allocation.name).filter(Boolean).join(" · ") || "Alokasi belum tersedia"}</p>
                </div>
                <ActionButton
                  size="sm"
                  variant="outline"
                  disabled={draft.approval_status === "pending"}
                  onClick={() => router.push(`/dashboard/keuangan/anggaran/tambah?budgetId=${encodeURIComponent(draft.id)}`)}
                >
                  {draft.approval_status === "pending" ? "Menunggu Approval" : "Lanjutkan Draft"}
                </ActionButton>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {!editingBudgetId && pendingRevisionForPeriod && (
        <GlassCard className="border-[var(--warning)]/25 bg-[var(--warning)]/5">
          <p className="text-sm font-semibold text-[var(--fg)]">Revisi periode ini sedang menunggu approval</p>
          <p className="mt-1 text-xs text-[var(--text-soft)]">
            Alokasi baru dapat ditambahkan ke Draft Revisi yang sama. Perubahan akan terlihat pada pengajuan approval yang sedang ditinjau.
          </p>
        </GlassCard>
      )}

      {/* ENTITY LIST */}

      {initialLoading && (
        <GlassCard>
          <div
            className="
              flex
              min-h-[180px]
              items-center
              justify-center
              text-sm
              text-[var(--text-soft)]
            "
          >
            <div className="text-center">
              <span
                className="
                  mx-auto
                  block
                  h-8
                  w-8
                  animate-spin
                  rounded-full
                  border-2
                  border-[var(--border-soft)]
                  border-t-[var(--primary)]
                "
              />

              <p className="mt-3">
                Memuat data anggaran...
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {!initialLoading &&
        getVisibleEntities().map(
          (entity) => {
            const groups =
              groupsByEntity[
                entity.id
              ] ?? [];

            const entityTotal =
              entityTotals[
                entity.id
              ] ?? 0;

            const entityOpen =
              openEntities[
                entity.id
              ] ?? false;

            const addCategoryOpen =
              openAddCategory[
                entity.id
              ] ?? false;

            const availableCategories =
              categories.filter(
                (category) =>
                  !groups.some(
                    (group) =>
                      group.category_id ===
                      category.id,
                  ),
              );

            return (
              <GlassCard
                key={entity.id}
                className="overflow-hidden p-0"
              >
                {/* =================================================
                    CARD INDUK - ENTITY
                ================================================= */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setOpenEntities(
                      (previous) => ({
                        ...previous,
                        [entity.id]:
                          !previous[
                            entity.id
                          ],
                      }),
                    )
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();

                      setOpenEntities(
                        (previous) => ({
                          ...previous,
                          [entity.id]:
                            !previous[
                              entity.id
                            ],
                        }),
                      );
                    }
                  }}
                  className="
                    flex
                    w-full
                    cursor-pointer
                    items-center
                    justify-between
                    gap-4
                    px-5
                    py-4
                    text-left
                    transition-colors
                    hover:bg-[var(--surface-soft)]
                    focus:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-[var(--primary)]
                  "
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <IconAction
                      variant={
                        entityOpen
                          ? "chevron-down"
                          : "chevron-right"
                      }
                      style="ghost"
                      size="md"
                      onClick={(event) => {
                        event.stopPropagation();

                        setOpenEntities(
                          (previous) => ({
                            ...previous,
                            [entity.id]:
                              !previous[
                                entity.id
                              ],
                          }),
                        );
                      }}
                      title={
                        entityOpen
                          ? "Tutup alokasi"
                          : "Buka alokasi"
                      }
                      className="
                        shrink-0
                        rounded-xl
                        bg-[var(--brand-primary-soft)]
                        text-[var(--primary)]

                        hover:bg-[var(--primary)]/10
                        hover:text-[var(--primary)]
                      "
                    />

                    <div className="min-w-0">
                      <p
                        className="
                          truncate
                          text-sm
                          font-bold
                          text-[var(--fg)]
                        "
                      >
                        {entity.name}
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-[10px]
                          text-[var(--text-soft)]
                        "
                      >
                        {groups.length}{" "}
                        kategori
                      </p>
                    </div>
                  </div>

                  <span
                    className="
                      shrink-0
                      text-sm
                      font-bold
                      text-[var(--primary)]
                    "
                  >
                    {formatRupiah(
                      entityTotal,
                    )}
                  </span>
                </div>

                {/* ENTITY CONTENT */}

                {entityOpen && (
                  <div
                    className="
                      space-y-4
                      border-t
                      border-[var(--border-soft)]
                      p-4
                      sm:p-5
                    "
                  >
                    {/* =================================================
                        CATEGORY CARDS
                    ================================================= */}
                    {groups.map(
                      (group) => {
                        const category =
                          categories.find(
                            (item) =>
                              item.id ===
                              group.category_id,
                          );

                        const subtotal =
                          group.types.reduce(
                            (
                              sum,
                              type,
                            ) =>
                              sum +
                              Number(
                                type.nominal || 0,
                              ),
                            0,
                          );

                        const groupKey =
                          `${entity.id}_${group.category_id}`;

                        const groupOpen =
                          openGroups[
                            groupKey
                          ] !== false;

                        return (
                          <div
                            key={group.category_id}
                            className="
                              border-b
                              border-[var(--border-soft)]
                              pb-4
                              last:border-b-0
                            "
                          >
                            {/* =================================================
                                CATEGORY HEADER
                                TANPA CARD
                            ================================================= */}

                            <div
                              className="
                                grid
                                grid-cols-[28px_32px_max-content_auto_max-content_1fr_auto]
                                items-center
                                gap-2
                                px-2
                                py-3
                              "
                            >
                              {/* TOGGLE */}

                              <IconAction
                                variant={
                                  groupOpen
                                    ? "chevron-down"
                                    : "chevron-right"
                                }
                                style="ghost"
                                size="sm"
                                onClick={() =>
                                  setOpenGroups(
                                    (previous) => ({
                                      ...previous,
                                      [groupKey]:
                                        !groupOpen,
                                    }),
                                  )
                                }
                                title={
                                  groupOpen
                                    ? "Tutup kategori"
                                    : "Buka kategori"
                                }
                                className="
                                  shrink-0
                                  rounded-lg
                                  bg-[var(--card)]
                                  text-[var(--text-soft)]

                                  hover:bg-[var(--surface-soft)]
                                  hover:text-[var(--primary)]
                                "
                              />

                              {/* ROW ACTION */}

                              <div className="flex items-center justify-center">
                                <RowActionMenu
                                  actions={[
                                    {
                                      label:
                                        "Hapus Kategori",
                                      onClick: () =>
                                        setPendingCategoryRemoval({ entityId: entity.id, categoryId: group.category_id }),
                                    },
                                  ]}
                                />
                              </div>

                              {/* KATEGORI */}

                              <span
                                className="
                                  whitespace-nowrap
                                  pr-2
                                  text-sm
                                  font-semibold
                                  text-[var(--fg)]
                                "
                              >
                                {category?.name ?? "Kategori"}
                              </span>

                              {/* SEPARATOR */}

                              <span
                                className="
                                  px-1
                                  text-sm
                                  font-medium
                                  text-[var(--text-soft)]
                                "
                              >
                                |
                              </span>

                              {/* KETERANGAN KATEGORI */}

                              <span
                                className="
                                  min-w-0
                                  truncate
                                  text-xs
                                  font-medium
                                  text-[var(--text-soft)]
                                "
                                title={
                                  category?.description ??
                                  category?.note ??
                                  "-"
                                }
                              >
                                {category?.description ??
                                  category?.note ??
                                  "-"}
                              </span>

                              {/* JUMLAH */}

                              <span
                                className="
                                  whitespace-nowrap
                                  text-right
                                  text-xs
                                  font-bold
                                  text-[var(--primary)]
                                "
                              >
                                {formatRupiah(
                                  subtotal,
                                )}
                              </span>
                            </div>

                            {/* Gunakan baris yang sama seperti halaman Revisi.
                                Tanpa card pembungkus agar lebar dan titik awal
                                kolom keterangan serta nominal tetap sejajar. */}
                            {groupOpen && (
                              <div>
                                {group.types.map((type, index) => (
                                  <RevisionItemRow
                                    key={type.expense_type_id}
                                    item={{
                                      id: type.expense_type_id,
                                      expense_type_id: type.expense_type_id,
                                      name: type.name,
                                      description: type.description,
                                      nominal: type.nominal,
                                      note: type.note,
                                    }}
                                    index={index}
                                    parseNumber={parseNumber}
                                    onChange={(patch) =>
                                      updateType(
                                        entity.id,
                                        group.category_id,
                                        type.expense_type_id,
                                        patch,
                                      )
                                    }
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      },
                    )}

                    {/* =================================================
                        ADD CATEGORY BUTTON
                    ================================================= */}

                    <div className="flex justify-end pt-1">
                      {!addCategoryOpen && (
                        <ActionButton
                          type="button"
                          variant="outline"
                          size="sm"
                          icon={Plus}
                          onClick={() =>
                            toggleAddCategory(
                              entity.id,
                            )
                          }
                        >
                          Tambah Kategori
                        </ActionButton>
                      )}
                    </div>

                    {/* =================================================
                        ADD CATEGORY FORM
                    ================================================= */}

                    {addCategoryOpen && (
                      <div
                        className="
                          rounded-2xl
                          border
                          border-dashed
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                          p-4
                        "
                      >
                        <div
                          className="
                            flex
                            items-end
                            gap-3
                          "
                        >
                          <div className="min-w-0 flex-1">
                            <SearchableSelect
                              label="Tambah Kategori"
                              value=""
                              onChange={(value) =>
                                addCategory(
                                  entity.id,
                                  String(value),
                                )
                              }
                              options={availableCategories.map(
                                (category) => ({
                                  label: category.name,
                                  value: category.id,
                                }),
                              )}
                            />
                          </div>

                          <IconAction variant="close" title="Batal menambah kategori" size="sm" onClick={() => toggleAddCategory(entity.id)} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </GlassCard>
            );
          },
        )}

      {/* SAVE */}

      <StickyActionCard
        icon={<Wallet size={17} />}
        title={editingBudgetId ? "Perbarui Draft Anggaran" : activeBudgetForPeriod ? "Tambahkan Alokasi Anggaran" : "Alokasi Anggaran"}
        description={editingBudgetId ? "Perubahan akan disimpan pada Draft periode ini." : activeBudgetForPeriod ? "Alokasi tambahan akan dimasukkan ke Draft Revisi periode aktif." : "Lengkapi periode, unit, dan rincian alokasi sebelum menyimpan draft."}
        actionsClassName="w-full sm:w-auto"
        actions={(
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <ActionButton variant="outline" className="min-w-[104px] sm:min-w-28" onClick={requestCancel}>Batal</ActionButton>
            <ActionButton
              variant="primary"
              className="min-w-[120px] sm:min-w-32"
              icon={Save}
              loading={loading}
              disabled={loading || initialLoading || !selectedPeriod || grandTotal <= 0}
              onClick={handleSubmit}
            >
              {editingBudgetId
                ? "Simpan Perubahan"
                : activeBudgetForPeriod
                  ? pendingRevisionForPeriod
                    ? "Tambahkan ke Revisi Menunggu"
                    : "Simpan Draft Revisi"
                  : "Simpan Draft"}
            </ActionButton>
          </div>
        )}
      />

      {actionDialog && (
        <BudgetActionDialog
          open
          kind={actionDialog.kind}
          title={actionDialog.title}
          description={actionDialog.description}
          confirmLabel={actionDialog.confirmLabel}
          loading={loading}
          onClose={closeActionDialog}
          onConfirm={() => void handleConfirmAction()}
        />
      )}

      {pendingCategoryRemoval && (
        <BudgetActionDialog
          open
          kind="confirm"
          title="Hapus kategori dari alokasi?"
          description="Kategori beserta nilai jenis yang sudah diisi akan dihapus dari alokasi ini."
          confirmLabel="Hapus Kategori"
          onClose={() => setPendingCategoryRemoval(null)}
          onConfirm={() => {
            removeCategory(pendingCategoryRemoval.entityId, pendingCategoryRemoval.categoryId);
            setPendingCategoryRemoval(null);
          }}
        />
      )}
    </div>
  );
}
