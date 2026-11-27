// ======================================================
// apps/web/shared/unit-features/product-configuration/ProductConfiguration.tsx
// ======================================================

"use client";

import { useMemo, useState } from "react";

import {
  ArrowLeft,
  Layers3,
  Package,
  Sparkles,
  Tags,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionBar from "@/components/ui/common/ActionBar";

import ProductCategoryList from "./components/ProductCategoryList";
import ProductCategoryForm from "./components/ProductCategoryForm";
import ProductTypeForm from "./components/ProductTypeForm";
import ProductConfigurationConfirmModal from "./components/ProductConfigurationConfirmModal";

import {
  useMasterProductCategories,
  useMasterProductCategoryActions,
  useMasterProductTypes,
  useMasterProductTypeActions,
  useProductCategoryConfigurations,
  useProductTypeConfigurations,
  useProductCategoryConfigurationActions,
  useProductTypeConfigurationActions,
} from "./hooks/ProductConfiguration.hooks";

import type {
  ProductCategoryConfigurationWithTypes,
  ProductConfigurationActionType,
  ProductConfigurationMode,
  ProductTypeConfiguration,
  ProductCategoryFormData,
  ProductTypeFormData,
} from "./types/ProductConfiguration.types";

import {
  buildCategoryConfigurationTree,
} from "./utils/productConfiguration.utils";

// =====================================================
// PROPS
// =====================================================

type ProductConfigurationProps = {
  mode?: ProductConfigurationMode;
  tenantId?: string;
  companyId?: string;
  unitId?: string;
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function ProductConfiguration({
  mode = "SYSTEM",
  tenantId,
  companyId,
  unitId,
  title,
  subtitle,
  showHeader = true,
  showBackButton = true,
  onBack,
}: ProductConfigurationProps) {
  const isSystem = mode === "SYSTEM";
  const isTenant = mode === "TENANT";
  const isUnit = mode === "UNIT";

  // ===================================================
  // OWNER VALIDATION
  // ===================================================

  const validOwner =
    isSystem ||
    (isTenant && Boolean(tenantId)) ||
    (isUnit && Boolean(companyId && unitId));

  // ===================================================
  // MASTER DATA
  // ===================================================

  const {
    items: masterCategories,
    loading: loadingMasterCategories,
    error: masterCategoryError,
    refetch: refetchMasterCategories,
  } = useMasterProductCategories();

  const {
    create: createMasterCategory,
    update: updateMasterCategory,
    remove: removeMasterCategory,
    toggle: toggleMasterCategory,
    loading: savingMasterCategory,
    error: masterCategoryActionError,
  } = useMasterProductCategoryActions();

  const {
    items: masterTypes,
    loading: loadingMasterTypes,
    error: masterTypeError,
    refetch: refetchMasterTypes,
  } = useMasterProductTypes();

  const {
    create: createMasterType,
    update: updateMasterType,
    remove: removeMasterType,
    toggle: toggleMasterType,
    loading: savingMasterType,
    error: masterTypeActionError,
  } = useMasterProductTypeActions();

  // ===================================================
  // CONFIGURATION
  // ===================================================

  const {
    items: categoryConfigurations,
    loading: loadingCategoryConfigurations,
    error: categoryConfigurationError,
    refetch: refetchCategoryConfigurations,
  } = useProductCategoryConfigurations(
    isTenant ? tenantId : undefined,
    isUnit ? companyId : undefined,
    isUnit ? unitId : undefined,
  );

  const {
    items: typeConfigurations,
    loading: loadingTypeConfigurations,
    error: typeConfigurationError,
    refetch: refetchTypeConfigurations,
  } = useProductTypeConfigurations(
    isTenant ? tenantId : undefined,
    isUnit ? companyId : undefined,
    isUnit ? unitId : undefined,
  );

  const {
    create: createCategoryConfiguration,
    update: updateCategoryConfiguration,
    remove: removeCategoryConfiguration,
    toggle: toggleCategoryConfiguration,
    loading: savingCategoryConfiguration,
    error: categoryConfigurationActionError,
  } = useProductCategoryConfigurationActions();

  const {
    create: createTypeConfiguration,
    update: updateTypeConfiguration,
    remove: removeTypeConfiguration,
    toggle: toggleTypeConfiguration,
    loading: savingTypeConfiguration,
    error: typeConfigurationActionError,
  } = useProductTypeConfigurationActions();

  // ===================================================
  // UI STATE
  // ===================================================

  const [openCategory, setOpenCategory] =
    useState<string | null>(null);

  const [openCategoryForm, setOpenCategoryForm] =
    useState(false);

  const [openTypeForm, setOpenTypeForm] =
    useState(false);

  const [categoryEditId, setCategoryEditId] =
    useState<string | null>(null);

  const [categoryFormData, setCategoryFormData] =
    useState<ProductCategoryFormData>({
      name: "",
      code: "",
      description: "",
      icon: "",
    });

  const [typeCategoryId, setTypeCategoryId] =
    useState<string | null>(null);

  const [typeEditId, setTypeEditId] =
    useState<string | null>(null);

  const [typeFormData, setTypeFormData] =
    useState<ProductTypeFormData>({
      name: "",
      code: "",
      description: "",
      icon: "",
    });

  // ===================================================
  // CONFIRM STATE
  // ===================================================

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [confirmAction, setConfirmAction] =
    useState<ProductConfigurationActionType | null>(null);

  const [confirmCategoryId, setConfirmCategoryId] =
    useState<string | null>(null);

  const [confirmTypeId, setConfirmTypeId] =
    useState<string | null>(null);

  // ===================================================
  // DISPLAY DATA
  // ===================================================

  const configData =
    useMemo<ProductCategoryConfigurationWithTypes[]>(
      () => {
        // ------------------------------------------------
        // SYSTEM = MASTER DATA
        // ------------------------------------------------

        if (isSystem) {
          return masterCategories.map((category) => ({
            id: String(category.id),

            tenant_id: null,
            company_id: null,
            unit_uuid: null,

            master_product_category_id:
              String(category.id),

            is_custom: false,

            code: category.code,
            name: category.name,

            description:
              category.description ?? null,

            icon:
              category.icon ?? null,

            is_active: category.is_active,

            sort_order:
              category.sort_order ?? 0,

            product_types: masterTypes
              .filter(
                (type) =>
                  String(type.product_category_id) ===
                  String(category.id),
              )
              .map((type) => ({
                id: String(type.id),

                tenant_id: null,
                company_id: null,
                unit_uuid: null,

                product_category_configuration_id:
                  String(category.id),

                master_product_type_id:
                  String(type.id),

                is_custom: false,

                code: type.code,
                name: type.name,

                description:
                  type.description ?? null,

                icon:
                  type.icon ?? null,                  
                is_active: type.is_active,

                sort_order:
                  type.sort_order ?? 0,
              })),
          }));
        }

        // ------------------------------------------------
        // TENANT / UNIT = CONFIGURATION
        // ------------------------------------------------

        return buildCategoryConfigurationTree(
          categoryConfigurations,
          typeConfigurations,
        );
      },
      [
        isSystem,
        masterCategories,
        masterTypes,
        categoryConfigurations,
        typeConfigurations,
      ],
    );

  // ===================================================
  // SUMMARY
  // ===================================================

  const summary = useMemo(() => {
    const types = configData.flatMap(
      (category) => category.product_types ?? [],
    );

    return {
      categoryCount: configData.length,
      typeCount: types.length,

      customCategoryCount:
        configData.filter(
          (category) => category.is_custom,
        ).length,

      customTypeCount:
        types.filter(
          (type) => type.is_custom,
        ).length,
    };
  }, [configData]);

  // ===================================================
  // LOADING
  // ===================================================

  const loading = isSystem
    ? loadingMasterCategories || loadingMasterTypes
    : loadingCategoryConfigurations ||
      loadingTypeConfigurations;

  const saving =
    savingMasterCategory ||
    savingMasterType ||
    savingCategoryConfiguration ||
    savingTypeConfiguration;

  // ===================================================
  // ERROR
  // ===================================================

  const errorMessage = validOwner
    ? masterCategoryError ||
      masterTypeError ||
      categoryConfigurationError ||
      typeConfigurationError ||
      masterCategoryActionError ||
      masterTypeActionError ||
      categoryConfigurationActionError ||
      typeConfigurationActionError ||
      null
    : null;

  // ===================================================
  // RESET
  // ===================================================

  const resetCategoryForm = () => {
    setOpenCategoryForm(false);
    setCategoryEditId(null);

    setCategoryFormData({
      name: "",
      code: "",
      description: "",
      icon: "",
    });
  };

  const resetTypeForm = () => {
    setOpenTypeForm(false);
    setTypeCategoryId(null);
    setTypeEditId(null);

    setTypeFormData({
      name: "",
      code: "",
      description: "",
      icon: "",
    });
  };

  // ===================================================
  // OPEN CATEGORY FORM
  // ===================================================

  const handleOpenCategoryForm = () => {
    setCategoryEditId(null);

    setCategoryFormData({
      name: "",
      code: "",
      description: "",
      icon: "",
    });

    setOpenCategoryForm(true);
  };

  // ===================================================
  // OPEN TYPE FORM
  // ===================================================

  const handleOpenTypeForm = (
    categoryId: string,
  ) => {
    setTypeCategoryId(String(categoryId));
    setTypeEditId(null);

    setTypeFormData({
      name: "",
      code: "",
      description: "",
      icon: "",
    });

    setOpenCategory(String(categoryId));
    setOpenTypeForm(true);
  };

  // ===================================================
  // FORM CHANGE
  // ===================================================

  const handleCategoryChange = (
    field: keyof ProductCategoryFormData,
    value: string,
  ) => {
    setCategoryFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleTypeChange = (
    field: keyof ProductTypeFormData,
    value: string,
  ) => {
    setTypeFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // ===================================================
  // SAVE CATEGORY
  // ===================================================

  const handleSaveCategory = async () => {
    const name = categoryFormData.name.trim();
    const code = categoryFormData.code.trim();
    const description =
      categoryFormData.description.trim();
    const icon =
      categoryFormData.icon.trim();      

    if (!name || !validOwner) {
      return;
    }

    try {
      // SYSTEM -> MASTER
      if (isSystem) {
        if (categoryEditId) {
          await updateMasterCategory(
            categoryEditId,
            {
              name,
              code,
              description,
              icon,
            },
          );
        } else {
          await createMasterCategory({
            name,
            code,
            description,
            icon,
          });
        }

        await refetchMasterCategories();
        resetCategoryForm();

        return;
      }

      // TENANT / UNIT -> CONFIGURATION
      const ownerPayload = isTenant
        ? {
            tenant_id: tenantId!,
            company_id: null,
            unit_uuid: null,
          }
        : {
            tenant_id: null,
            company_id: companyId!,
            unit_uuid: unitId!,
          };

      if (categoryEditId) {
        await updateCategoryConfiguration(
          categoryEditId,
          {
            code,
            name,
            description,
            icon,
          },
        );
      } else {
        await createCategoryConfiguration({
          ...ownerPayload,

          master_product_category_id: null,
          is_custom: true,

          code,
          name,
          description,
          icon,
        });
      }

      await refetchCategoryConfigurations();
      resetCategoryForm();
    } catch {
      // Hook handles error.
    }
  };

  // ===================================================
  // SAVE TYPE
  // ===================================================

  const handleSaveType = async () => {
    const categoryId = typeCategoryId;
    const name = typeFormData.name.trim();
    const code = typeFormData.code.trim();
    const description =
      typeFormData.description.trim();
    const icon =
      typeFormData.icon.trim();      

    if (!categoryId || !name || !validOwner) {
      return;
    }

    try {
      // SYSTEM -> MASTER
      if (isSystem) {
        if (typeEditId) {
          await updateMasterType(
            typeEditId,
            {
              product_category_id: categoryId,
              name,
              code,
              description,
              icon,
            },
          );
        } else {
          await createMasterType({
            product_category_id: categoryId,
            name,
            code,
            description,
            icon,
          });
        }

        await refetchMasterTypes();
        resetTypeForm();

        return;
      }

      // TENANT / UNIT -> CONFIGURATION
      const ownerPayload = isTenant
        ? {
            tenant_id: tenantId!,
            company_id: null,
            unit_uuid: null,
          }
        : {
            tenant_id: null,
            company_id: companyId!,
            unit_uuid: unitId!,
          };

      if (typeEditId) {
        await updateTypeConfiguration(
          typeEditId,
          {
            product_category_configuration_id:
              categoryId,

            code,
            name,
            description,
            icon,
          },
        );
      } else {
        await createTypeConfiguration({
          ...ownerPayload,

          product_category_configuration_id:
            categoryId,

          master_product_type_id: null,
          is_custom: true,

          code,
          name,
          description,
          icon,
        });
      }

      await refetchTypeConfigurations();
      resetTypeForm();
    } catch {
      // Hook handles error.
    }
  };

  // ===================================================
  // FIND CATEGORY
  // ===================================================

  const findCategory = (
    categoryId: string,
  ) =>
    configData.find(
      (category) =>
        String(category.id) ===
        String(categoryId),
    );

  // ===================================================
  // FIND TYPE
  // ===================================================

  const findType = (
    categoryId: string,
    typeId: string,
  ): ProductTypeConfiguration | undefined =>
    findCategory(categoryId)?.product_types.find(
      (type) =>
        String(type.id) === String(typeId),
    );

  // ===================================================
  // CONFIRM OPEN
  // ===================================================

  const handleConfirmOpen = (
    action: ProductConfigurationActionType,
    categoryId: string,
    typeId?: string,
  ) => {
    setConfirmAction(action);

    setConfirmCategoryId(
      String(categoryId),
    );

    setConfirmTypeId(
      typeId ? String(typeId) : null,
    );

    setConfirmOpen(true);
  };

  // ===================================================
  // CONFIRM CLOSE
  // ===================================================

  const handleConfirmClose = () => {
    if (saving) {
      return;
    }

    setConfirmOpen(false);
    setConfirmAction(null);
    setConfirmCategoryId(null);
    setConfirmTypeId(null);
  };

  // ===================================================
  // CONFIRM ACTION
  // ===================================================

  const handleConfirmAction = async () => {
    if (
      !confirmAction ||
      !confirmCategoryId ||
      !validOwner
    ) {
      return;
    }

    try {
      if (confirmAction === "delete") {
        if (confirmTypeId) {
          if (isSystem) {
            await removeMasterType(
              confirmTypeId,
            );

            await refetchMasterTypes();
          } else {
            await removeTypeConfiguration(
              confirmTypeId,
            );

            await Promise.all([
              refetchTypeConfigurations(),
              refetchCategoryConfigurations(),
            ]);
          }
        } else {
          if (isSystem) {
            await removeMasterCategory(
              confirmCategoryId,
            );

            await Promise.all([
              refetchMasterCategories(),
              refetchMasterTypes(),
            ]);
          } else {
            await removeCategoryConfiguration(
              confirmCategoryId,
            );

            await Promise.all([
              refetchCategoryConfigurations(),
              refetchTypeConfigurations(),
            ]);
          }
        }
      }

      if (confirmAction === "toggle") {
        if (confirmTypeId) {
          if (isSystem) {
            await toggleMasterType(
              confirmTypeId,
            );

            await refetchMasterTypes();
          } else {
            await toggleTypeConfiguration(
              confirmTypeId,
            );

            await refetchTypeConfigurations();
          }
        } else {
          if (isSystem) {
            await toggleMasterCategory(
              confirmCategoryId,
            );

            await refetchMasterCategories();
          } else {
            await toggleCategoryConfiguration(
              confirmCategoryId,
            );

            await refetchCategoryConfigurations();
          }
        }
      }

      handleConfirmClose();
    } catch {
      // Hook handles error.
    }
  };

  // ===================================================
  // EDIT CATEGORY
  // ===================================================

  const handleEditCategory = (
    category: ProductCategoryConfigurationWithTypes,
  ) => {
    setCategoryEditId(
      String(category.id),
    );

    setCategoryFormData({
      name: category.name,
      code: category.code ?? "",
      description:
        category.description ?? "",
      icon: category.icon ?? "",     
    });

    setOpenCategoryForm(true);
  };

  // ===================================================
  // EDIT TYPE
  // ===================================================

  const handleEditType = (
    categoryId: string,
    typeId: string,
  ) => {
    const type = findType(
      categoryId,
      typeId,
    );

    if (!type) {
      return;
    }

    setTypeCategoryId(
      String(categoryId),
    );

    setTypeEditId(
      String(typeId),
    );

    setTypeFormData({
      name: type.name,
      code: type.code ?? "",
      description:
        type.description ?? "",
      icon: type.icon ?? "",      
    });

    setOpenCategory(
      String(categoryId),
    );

    setOpenTypeForm(true);
  };

  // ===================================================
  // TYPE CATEGORY NAME
  // ===================================================

  const typeCategoryName = useMemo(() => {
    if (!typeCategoryId) {
      return "";
    }

    return (
      findCategory(typeCategoryId)?.name ?? ""
    );
  }, [
    typeCategoryId,
    configData,
  ]);

  // ===================================================
  // CONFIRM TARGET NAME
  // ===================================================

  const confirmTargetName =
    useMemo<string | undefined>(() => {
      if (!confirmCategoryId) {
        return undefined;
      }

      if (confirmTypeId) {
        return (
          findType(
            confirmCategoryId,
            confirmTypeId,
          )?.name ?? undefined
        );
      }

      return (
        findCategory(
          confirmCategoryId,
        )?.name ?? undefined
      );
    }, [
      confirmCategoryId,
      confirmTypeId,
      configData,
    ]);

  // ===================================================
  // DEFAULT STATUS
  //
  // Default hanya dianggap sudah diterapkan apabila:
  //
  // 1. Semua master category memiliki configuration.
  // 2. Semua configuration category tersebut berasal
  //    dari master.
  // 3. Semua master type memiliki configuration.
  // 4. Semua configuration type tersebut berasal dari
  //    master.
  //
  // Custom category/type tidak membuat Default dianggap
  // selesai.
  //
  // Jika seluruh configuration master dihapus, kondisi
  // menjadi false dan tombol Default tampil kembali.
  // ===================================================

  const configuredMasterCategoryIds =
    useMemo(() => {
      return new Set(
        categoryConfigurations
          .filter(
            (category) =>
              category.is_custom !== true &&
              category.master_product_category_id != null,
          )
          .map(
            (category) =>
              String(
                category.master_product_category_id,
              ),
          ),
      );
    }, [categoryConfigurations]);

  const configuredMasterTypeIds =
    useMemo(() => {
      return new Set(
        typeConfigurations
          .filter(
            (type) =>
              type.is_custom !== true &&
              type.master_product_type_id != null,
          )
          .map(
            (type) =>
              String(
                type.master_product_type_id,
              ),
          ),
      );
    }, [typeConfigurations]);

  const allMasterCategoriesConfigured =
    masterCategories.length > 0 &&
    masterCategories.every(
      (masterCategory) =>
        configuredMasterCategoryIds.has(
          String(masterCategory.id),
        ),
    );

  const allMasterTypesConfigured =
    masterTypes.every(
      (masterType) =>
        configuredMasterTypeIds.has(
          String(masterType.id),
        ),
    );

  const isDefault =
    !isSystem &&
    allMasterCategoriesConfigured &&
    allMasterTypesConfigured;

  // ===================================================
  // USE DEFAULT MASTER CONFIGURATION
  // ===================================================

  const handleUseDefault = async () => {
    if (
      isSystem ||
      !validOwner ||
      saving
    ) {
      return;
    }

    try {
      const ownerPayload = isTenant
        ? {
            tenant_id: tenantId!,
            company_id: null,
            unit_uuid: null,
          }
        : {
            tenant_id: null,
            company_id: companyId!,
            unit_uuid: unitId!,
          };

      // -------------------------------------------------
      // LOAD MASTER TERBARU
      // -------------------------------------------------

      const [
        latestMasterCategories,
        latestMasterTypes,
      ] = await Promise.all([
        refetchMasterCategories(),
        refetchMasterTypes(),
      ]);

      // -------------------------------------------------
      // LOAD CONFIGURATION TERBARU
      // -------------------------------------------------

      let latestCategories =
        await refetchCategoryConfigurations();

      let latestTypes =
        await refetchTypeConfigurations();

      // -------------------------------------------------
      // CREATE CATEGORY CONFIGURATION
      // HANYA MASTER YANG BELUM ADA
      // -------------------------------------------------

      for (
        const masterCategory of
          latestMasterCategories
      ) {
        const exists =
          latestCategories.some(
            (config) =>
              config.is_custom !== true &&
              config.master_product_category_id != null &&
              String(
                config.master_product_category_id,
              ) ===
                String(masterCategory.id),
          );

        if (exists) {
          continue;
        }

        await createCategoryConfiguration({
          ...ownerPayload,

          master_product_category_id:
            masterCategory.id,

          is_custom: false,

          code: masterCategory.code,
          name: masterCategory.name,

          description:
            masterCategory.description ?? null,

          icon:
            masterCategory.icon ?? null,

          is_active:
            masterCategory.is_active,

          sort_order:
            masterCategory.sort_order ?? 0,
        });
      }

      // -------------------------------------------------
      // RELOAD CATEGORY CONFIGURATION
      // -------------------------------------------------

      latestCategories =
        await refetchCategoryConfigurations();

      // -------------------------------------------------
      // CREATE TYPE CONFIGURATION
      // -------------------------------------------------

      for (
        const masterType of
          latestMasterTypes
      ) {
        const categoryConfiguration =
          latestCategories.find(
            (category) =>
              category.is_custom !== true &&
              category.master_product_category_id !=
                null &&
              String(
                category.master_product_category_id,
              ) ===
                String(
                  masterType.product_category_id,
                ),
          );

        if (!categoryConfiguration) {
          console.warn(
            "Default type dilewati karena category configuration tidak ditemukan.",
            {
              masterTypeId:
                masterType.id,

              masterTypeName:
                masterType.name,

              masterCategoryId:
                masterType.product_category_id,
            },
          );

          continue;
        }

        const exists =
          latestTypes.some(
            (config) =>
              config.is_custom !== true &&
              config.master_product_type_id !=
                null &&
              String(
                config.master_product_type_id,
              ) ===
                String(masterType.id),
          );

        if (exists) {
          continue;
        }

        await createTypeConfiguration({
          ...ownerPayload,

          product_category_configuration_id:
            categoryConfiguration.id,

          master_product_type_id:
            masterType.id,

          is_custom: false,

          code: masterType.code,
          name: masterType.name,

          description:
            masterType.description ?? null,
          icon:
            masterType.icon ?? null,

          is_active:
            masterType.is_active,

          sort_order:
            masterType.sort_order ?? 0,
        });

        // Update local lookup agar type berikutnya
        // tetap dapat diperiksa tanpa fake object.
        latestTypes = [
          ...latestTypes,
          {
            id: String(masterType.id),

            tenant_id:
              ownerPayload.tenant_id,

            company_id:
              ownerPayload.company_id,

            unit_uuid:
              ownerPayload.unit_uuid,

            product_category_configuration_id:
              String(
                categoryConfiguration.id,
              ),

            master_product_type_id:
              String(masterType.id),

            is_custom: false,

            code: masterType.code,
            name: masterType.name,

            description:
              masterType.description ?? null,
            icon:
              masterType.icon ?? null,
            is_active:
              masterType.is_active,

            sort_order:
              masterType.sort_order ?? 0,
          },
        ];
      }

      // -------------------------------------------------
      // FINAL REFRESH
      // -------------------------------------------------

      await Promise.all([
        refetchCategoryConfigurations(),
        refetchTypeConfigurations(),
      ]);
    } catch (error) {
      console.error(
        "GAGAL APPLY DEFAULT PRODUCT CONFIGURATION:",
        error,
      );
    }
  };

  // ===================================================
  // PAGE TEXT
  // ===================================================

  const pageTitle =
    title || "Konfigurasi Produk";

  const pageSubtitle =
    subtitle ||
    (
      isSystem
        ? "Kelola kategori dan jenis produk master"
        : isTenant
          ? "Kelola kategori dan jenis produk untuk tenant"
          : "Kelola kategori dan jenis produk untuk company unit"
    );

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        min-h-screen
        space-y-6
        px-2
        pb-32
        text-[var(--fg)]
        sm:px-3
      "
    >
      {/* HEADER */}

      {showHeader && (
        <PageHeader
          title={pageTitle}
          subtitle={pageSubtitle}
          icon={<Package size={23} />}
          gradient
          className="mt-4"
          actions={
            showBackButton && onBack ? (
              <ActionButton
                variant="secondary"
                icon={ArrowLeft}
                onClick={onBack}
              >
                Kembali
              </ActionButton>
            ) : undefined
          }
        />
      )}

      {/* ERROR */}

      {errorMessage && (
        <GlassCard
          className="
            border-red-500/30
            bg-red-500/5
            px-4
            py-3
          "
        >
          <p
            className="
              text-xs
              font-medium
              text-red-500
            "
          >
            {errorMessage}
          </p>
        </GlassCard>
      )}

      {/* SUMMARY */}

      <div
        className="
          grid
          gap-4
          sm:grid-cols-3
        "
      >
        <SummaryCard
          icon={Tags}
          title="Kategori"
          value={summary.categoryCount}
          accent="primary"
          variant="glass"
          iconStyle="soft"
        />

        <SummaryCard
          icon={Package}
          title="Jenis"
          value={summary.typeCount}
          accent="blue"
          variant="glass"
          iconStyle="soft"
        />

        <SummaryCard
          icon={Sparkles}
          title="Custom"
          value={
            summary.customCategoryCount +
            summary.customTypeCount
          }
          accent="amber"
          variant="glass"
          iconStyle="soft"
        />
      </div>

      {/* SECTION */}

      <ActionBar
        title="Struktur Produk"
        icon={<Layers3 size={19} />}
      />

      {/* CATEGORY FORM */}

      <ProductCategoryForm
        open={openCategoryForm}
        onClose={resetCategoryForm}
        loading={saving}
        editId={categoryEditId}
        mode={mode}
        data={categoryFormData}
        onChange={handleCategoryChange}
        onSave={handleSaveCategory}
      />

      {/* CONTENT */}

      {loading ? (
        <GlassCard
          className="
            flex
            min-h-[220px]
            items-center
            justify-center
          "
        >
          <div
            className="
              flex
              flex-col
              items-center
              gap-3
              text-center
            "
          >
            <div
              className="
                h-6
                w-6
                animate-spin
                rounded-full
                border-2
                border-[var(--border-soft)]
                border-t-[var(--brand-primary)]
              "
            />

            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Memuat konfigurasi produk...
            </p>
          </div>
        </GlassCard>
      ) : (
        <ProductCategoryList
          data={configData}
          mode={mode}
          emptyTitle="Belum ada kategori"
          emptyDescription={
            isSystem
              ? "Tambahkan kategori produk ke dalam master."
              : "Gunakan kategori master atau tambahkan kategori custom."
          }
          loading={saving}
          hasDefaultConfiguration={isDefault}
          onAdd={handleOpenCategoryForm}
          onUseDefault={handleUseDefault}
          onEdit={handleEditCategory}
          onDelete={(id) =>
            handleConfirmOpen(
              "delete",
              id,
            )
          }
          onToggle={(id) =>
            handleConfirmOpen(
              "toggle",
              id,
            )
          }
          openCategory={openCategory}
          onToggleCategory={(categoryId) =>
            setOpenCategory(
              (current) =>
                current === categoryId
                  ? null
                  : categoryId,
            )
          }
          onAddType={handleOpenTypeForm}
          onEditType={handleEditType}
          onDeleteType={(
            categoryId,
            typeId,
          ) =>
            handleConfirmOpen(
              "delete",
              categoryId,
              typeId,
            )
          }
          onToggleType={(
            categoryId,
            typeId,
          ) =>
            handleConfirmOpen(
              "toggle",
              categoryId,
              typeId,
            )
          }
        />
      )}

      {/* TYPE FORM */}

      <ProductTypeForm
        open={openTypeForm}
        onClose={resetTypeForm}
        mode={mode}
        loading={saving}
        editId={typeEditId}
        categoryName={typeCategoryName}
        data={typeFormData}
        onChange={handleTypeChange}
        onSave={handleSaveType}
      />

      {/* CONFIRM */}

      <ProductConfigurationConfirmModal
        open={confirmOpen}
        onClose={handleConfirmClose}
        loading={saving}
        actionType={confirmAction}
        targetName={confirmTargetName}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}

