// ======================================================
// apps/web/shared/unit-features/brands/Brands.tsx
// ======================================================

"use client";

import {
  useContext,
  useState,
} from "react";

import {
  ArrowLeft,
} from "lucide-react";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";

import BrandList from "./components/BrandList";
import BrandForm from "./components/BrandForm";
import BrandConfirmModal from "./components/BrandConfirmModal";

import {
  useBrands,
} from "./hooks/Brands.hooks";

import type {
  Brand,
  BrandActionType,
  BrandsProps,
} from "./types/Brands.types";

// =====================================================
// COMPONENT
// =====================================================

export default function Brands({
  mode = "SYSTEM",
  tenantId,
  unitUuid,
  showBackButton = false,
  onBack,
}: BrandsProps) {
  const {
    activeUnit,
    tenant,
  } = useContext(
    DashboardContext,
  );

  const resolvedEntityLabel =
    mode === "UNIT"
      ? activeUnit?.nama_unit ||
        "Unit Usaha"
      : mode === "TENANT"
        ? tenant?.name ||
          "Tenant"
        : "Master";

  // ===================================================
  // HOOK
  // ===================================================

  const {
    data,
    loading,
    errorMessage,
    save,
    useDefault,
    remove,
    toggle,
    clearError,
  } = useBrands({
    mode,
    tenantId,
    unitUuid,
  });

  // ===================================================
  // STATE
  // ===================================================

  const [
    openList,
    setOpenList,
  ] = useState(true);

  const [
    openDrawer,
    setOpenDrawer,
  ] = useState(false);

  const [
    editId,
    setEditId,
  ] = useState<string | null>(null);

  const [
    nama,
    setNama,
  ] = useState("");

  const [
    kode,
    setKode,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    deleteId,
    setDeleteId,
  ] = useState<string | null>(null);

  const [
    openModal,
    setOpenModal,
  ] = useState(false);

  const [
    actionType,
    setActionType,
  ] = useState<BrandActionType | null>(
    null,
  );

  // ===================================================
  // MODE
  // ===================================================

  const isSystem =
    mode === "SYSTEM";

  const isTenant =
    mode === "TENANT";

  const isUnit =
    mode === "UNIT";

  // ===================================================
  // SCOPE VALIDATION
  // ===================================================

  const canUseMasterScope =
    isSystem;

  const canUseTenantScope =
    isTenant &&
    Boolean(tenantId);

  const canUseUnitScope =
    isUnit &&
    Boolean(unitUuid);

  // ===================================================
  // DEFAULT STATUS
  //
  // Custom brand saja tidak dianggap sebagai
  // konfigurasi default.
  //
  // Tombol Default baru hilang apabila terdapat
  // brand yang berasal dari master.
  // ===================================================

  const hasDefaultConfiguration =
    !isSystem &&
    data.some(
      (item) =>
        Boolean(
          item.master_brand_id,
        ),
    );

  // ===================================================
  // PAGE TEXT
  // ===================================================

  const listTitle =
    isSystem
      ? "Daftar Brand"
      : isTenant
        ? "Brand Tenant"
        : "Brand Unit";

  const emptyTitle =
    isSystem
      ? "Belum ada brand"
      : "Belum ada konfigurasi brand";

  const emptyDescription =
    isSystem
      ? "Tambahkan brand seperti Samsung, Apple, Unilever, Nestlé, dan lainnya."
      : isTenant
        ? "Gunakan brand default dari master atau tambahkan brand custom untuk tenant."
        : "Gunakan brand default dari master atau tambahkan brand custom untuk company unit.";

  // ===================================================
  // RESET FORM
  // ===================================================

  const resetForm = () => {
    setNama("");
    setKode("");
    setDescription("");
    setEditId(null);
  };

  // ===================================================
  // CREATE
  // ===================================================

  const handleCreate = () => {
    if (
      isSystem &&
      !canUseMasterScope
    ) {
      return;
    }

    if (
      isTenant &&
      !canUseTenantScope
    ) {
      return;
    }

    if (
      isUnit &&
      !canUseUnitScope
    ) {
      return;
    }

    resetForm();
    clearError();
    setOpenDrawer(true);
  };

  // ===================================================
  // EDIT
  // ===================================================

  const handleEdit = (
    item: Brand,
  ) => {
    setEditId(
      item.id,
    );

    setNama(
      item.name || "",
    );

    setKode(
      item.kode || "",
    );

    setDescription(
      item.description || "",
    );

    clearError();
    setOpenDrawer(true);
  };

  // ===================================================
  // CLOSE FORM
  // ===================================================

  const handleCloseDrawer = () => {
    if (loading) {
      return;
    }

    resetForm();
    setOpenDrawer(false);
  };

  // ===================================================
  // SAVE
  // ===================================================

  const handleSave = async () => {
    if (
      !nama.trim() ||
      loading
    ) {
      return;
    }

    try {
      await save(
        {
          name: nama,
          kode,
          description,
        },
        editId,
      );

      resetForm();
      setOpenDrawer(false);
    } catch {
      // Error ditangani oleh hook.
    }
  };

  // ===================================================
  // USE DEFAULT
  // ===================================================

  const handleUseDefault =
    async () => {
      if (
        loading
      ) {
        return;
      }

      if (
        isTenant &&
        !tenantId
      ) {
        return;
      }

      if (
        isUnit &&
        !unitUuid
      ) {
        return;
      }

      if (
        isSystem
      ) {
        return;
      }

      try {
        await useDefault();
      } catch {
        // Error ditangani oleh hook.
      }
    };

  // ===================================================
  // OPEN CONFIRM
  // ===================================================

  const handleOpenConfirm = (
    id: string,
    type: BrandActionType,
  ) => {
    setActionType(
      type,
    );

    setDeleteId(
      id,
    );

    setOpenModal(
      true,
    );
  };

  // ===================================================
  // CLOSE CONFIRM
  // ===================================================

  const handleCloseConfirm = () => {
    if (loading) {
      return;
    }

    setOpenModal(false);
    setDeleteId(null);
    setActionType(null);
  };

  // ===================================================
  // CONFIRM ACTION
  // ===================================================

  const handleConfirm =
    async () => {
      if (
        !deleteId ||
        !actionType ||
        loading
      ) {
        return;
      }

      try {
        if (
          actionType ===
          "delete"
        ) {
          await remove(
            deleteId,
          );
        }

        if (
          actionType ===
          "toggle"
        ) {
          await toggle(
            deleteId,
          );
        }

        setOpenModal(false);
        setDeleteId(null);
        setActionType(null);
      } catch {
        // Error ditangani oleh hook.
      }
    };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
      "
    >
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        className="mt-6"
        actions={
          showBackButton &&
          onBack ? (
            <ActionButton
              variant="secondary"
              icon={ArrowLeft}
              onClick={
                onBack
              }
            >
              Kembali
            </ActionButton>
          ) : undefined
        }
      />

      {/* =================================================
          ERROR
      ================================================= */}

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

      {/* =================================================
          BRAND LIST
      ================================================= */}

      <BrandList
        data={data}
        mode={mode}
        entityLabel={
          resolvedEntityLabel
        }
        openList={
          openList
        }
        onToggleList={() =>
          setOpenList(
            (current) =>
              !current,
          )
        }
        listTitle={
          listTitle
        }
        emptyTitle={
          emptyTitle
        }
        emptyDescription={
          emptyDescription
        }
        loading={
          loading
        }
        tenantId={
          tenantId
        }
        unitUuid={
          unitUuid
        }
        hasDefaultConfiguration={
          hasDefaultConfiguration
        }
        onAdd={
          handleCreate
        }
        onUseDefault={
          handleUseDefault
        }
        onEdit={
          handleEdit
        }
        onDelete={(
          id,
        ) =>
          handleOpenConfirm(
            id,
            "delete",
          )
        }
        onToggle={(
          id,
        ) =>
          handleOpenConfirm(
            id,
            "toggle",
          )
        }
      />

      {/* =================================================
          FORM DRAWER
      ================================================= */}

      <BrandForm
        open={
          openDrawer
        }
        onClose={
          handleCloseDrawer
        }
        mode={
          mode
        }
        loading={
          loading
        }
        editId={
          editId
        }
        nama={
          nama
        }
        kode={
          kode
        }
        description={
          description
        }
        onNamaChange={
          setNama
        }
        onKodeChange={
          setKode
        }
        onDescriptionChange={
          setDescription
        }
        onSave={
          handleSave
        }
        tenantId={
          tenantId
        }
        unitUuid={
          unitUuid
        }
      />

      {/* =================================================
          CONFIRM MODAL
      ================================================= */}

      <BrandConfirmModal
        open={
          openModal
        }
        onClose={
          handleCloseConfirm
        }
        loading={
          loading
        }
        actionType={
          actionType
        }
        onConfirm={
          handleConfirm
        }
      />
    </div>
  );
}

