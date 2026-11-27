// ======================================================
// apps/web/shared/unit-features/product-units/ProductUnits.tsx
// ======================================================

"use client";

import { useContext, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { DashboardContext } from "@/app/dashboard/_core/DashboardContext";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ProductUnitList from "./components/ProductUnitList";
import ProductUnitForm from "./components/ProductUnitForm";
import ProductUnitConfirmModal from "./components/ProductUnitConfirmModal";
import { useProductUnits } from "./hooks/ProductUnits.hooks";
import type {
  ProductUnit,
  ProductUnitActionType,
  ProductUnitsProps,
} from "./types/ProductUnits.types";

// =====================================================
// COMPONENT
// =====================================================

export default function ProductUnits({
  mode = "SYSTEM",
  tenantId,
  unitUuid,
  showBackButton = false,
  onBack,
}: ProductUnitsProps) {

  const {tenant,} = useContext(DashboardContext,);
  const resolvedTenantName = tenant?.name?.trim() || "Tenant";  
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
  } = useProductUnits({
    mode,
    tenantId,
    unitUuid,
  });

  // ===================================================
  // STATE
  // ===================================================

  const [openList, setOpenList] = useState(true);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editId, setEditId] = useState<string | null>(null,);
  const [nama, setNama] = useState("");
  const [simbol, setSimbol] = useState("");
  const [description, setDescription] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null,);
  const [openModal, setOpenModal] = useState(false);
  const [actionType, setActionType] = useState<ProductUnitActionType | null>(null,);

  // ===================================================
  // MODE
  // ===================================================

  const isSystem = mode === "SYSTEM";
  const isTenant = mode === "TENANT";
  const isUnit = mode === "UNIT";

  // ===================================================
  // SCOPE VALIDATION
  // ===================================================

  const canUseMasterScope = isSystem;
  const canUseTenantScope = isTenant && Boolean(tenantId);
  const canUseUnitScope = isUnit && Boolean(unitUuid);

  // ===================================================
  // DEFAULT STATUS
  //
  // Default dianggap sudah dikonfigurasi apabila
  // minimal terdapat satu item yang berasal dari
  // master product unit.
  //
  // Custom unit saja tidak menghilangkan tombol
  // Default.
  // ===================================================

  const hasDefaultConfiguration = (isTenant || isUnit) && 
    data.some((item) => Boolean(item.master_product_unit_id,),);

  // ===================================================
  // PAGE TEXT
  // ===================================================

  const emptyTitle =
    isSystem
      ? "Belum ada satuan"
      : "Belum ada konfigurasi satuan";

  const emptyDescription =
    isSystem
      ? "Tambahkan satuan produk seperti Kg, Pcs, Meter, Loter, Box, dan lainnya."
      : isTenant
        ? "Tambahkan product unit custom untuk tenant."
        : "Gunakan satuan default dari master atau tambahkan product unit custom untuk company unit.";

  // ===================================================
  // RESET FORM
  // ===================================================

  const resetForm = () => {
    setNama("");
    setSimbol("");
    setDescription("");
    setEditId(null);
  };

  // ===================================================
  // OPEN ADD
  // ===================================================

  const handleOpenAdd = () => {
    if (isSystem && !canUseMasterScope) {return;}
    if (isTenant && !canUseTenantScope) {return;}
    if (isUnit && !canUseUnitScope) {return;}
    resetForm();
    clearError();
    setOpenDrawer(true);
  };

  // ===================================================
  // OPEN EDIT
  // ===================================================

  const handleEdit = (
    item: ProductUnit,
  ) => {
    setEditId(item.id,);
    setNama(item.name || "",);
    setSimbol(item.symbol || "",);
    setDescription(item.description || "",);
    clearError();
    setOpenDrawer(true);
  };

  // ===================================================
  // CLOSE DRAWER
  // ===================================================

  const handleCloseDrawer = () => {
    if (loading) {return;}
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
          symbol: simbol,
          description,
        },
        editId,
      );

      resetForm();
      setOpenDrawer(false);
    } catch {
      // Error sudah ditangani
      // oleh hook.
    }
  };

  // ===================================================
  // USE DEFAULT
  // ===================================================

  const handleUseDefault =
    async () => {
      if (loading) {return;}
      if (isTenant && !tenantId) {return;}
      if (isUnit && !unitUuid) {return;}
      if (!isTenant && !isUnit) {return;}
      try {await useDefault();
      } catch {
        // Error sudah ditangani
        // oleh hook.
      }
    };

  // ===================================================
  // OPEN CONFIRM
  // ===================================================

  const handleOpenConfirm = (
    id: string,
    type: ProductUnitActionType,
  ) => {
    setActionType(type,);
    setDeleteId(id,);
    setOpenModal(true,);
  };

  // ===================================================
  // CLOSE CONFIRM
  // ===================================================

  const handleCloseConfirm = () => {
    if (loading) {return;}
    setOpenModal(false);
    setDeleteId(null);
    setActionType(null);
  };

  // ===================================================
  // CONFIRM DELETE / TOGGLE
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
        if (actionType === "delete") {await remove(deleteId,);}
        if (actionType === "toggle") {await toggle(deleteId,);}
        setOpenModal(false);
        setDeleteId(null);
        setActionType(null);
      } catch {
        // Error sudah ditangani
        // oleh hook.
      }
    };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="space-y-6 px-2 pb-24">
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
          PRODUCT UNIT LIST
      ================================================= */}

      <ProductUnitList
        data={data}
        mode={mode}
        tenantName={mode === "TENANT" ? resolvedTenantName : null}
        openList={openList}
        onToggleList={() => setOpenList((current) => !current)}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        loading={loading}
        tenantId={tenantId}
        unitUuid={unitUuid}
        hasDefaultConfiguration={hasDefaultConfiguration}
        onAdd={handleOpenAdd}
        onUseDefault={handleUseDefault}
        onEdit={handleEdit}
        onDelete={(id) => handleOpenConfirm(id, "delete",)}
        onToggle={(id) => handleOpenConfirm(id, "toggle",)}
      />

      {/* =================================================
          FORM DRAWER
      ================================================= */}

      <ProductUnitForm
        open={openDrawer}
        onClose={handleCloseDrawer}
        mode={mode}
        loading={loading}
        editId={editId}
        nama={nama}
        simbol={simbol}
        description={description}
        onNamaChange={setNama}
        onSimbolChange={setSimbol}
        onDescriptionChange={setDescription}
        onSave={handleSave}
        tenantId={tenantId}
        unitUuid={unitUuid}
      />

      {/* =================================================
          CONFIRM MODAL
      ================================================= */}

      <ProductUnitConfirmModal
        open={openModal}
        onClose={handleCloseConfirm}
        loading={loading}
        actionType={actionType}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

