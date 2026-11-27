//=======================================================
// apps\web\shared\unit-features\warehouse\Warehouses.tsx
//=======================================================

"use client";

import {
  useContext,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import WarehouseConfirmModal from "./components/WarehouseConfirmModal";
import WarehouseForm from "./components/WarehouseForm";
import WarehouseList from "./components/WarehouseList";

import { useWarehouses } from "./hooks/Warehouses.hooks";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import type {
  Warehouse,
  WarehouseFormData,
  WarehousesProps,
} from "./types/Warehouses.types";

// =====================================================
// EMPTY FORM
// =====================================================

const EMPTY_FORM: WarehouseFormData = {
  tenant_id: null,
  unit_uuid: null,

  kode: "",
  nama: "",
  description: "",
  kapasitas: "",
  suhu: "",
  productUnitId: "",
  alamat: "",
  isActive: true,
};

// =====================================================
// COMPONENT
// =====================================================

export default function Warehouses({
  mode,
  showHeader = true,
  entityLabel,
  entityId,
  fetchUrl,
  saveUrl,
  backUrl,
  itemLabel = "Gudang",
}: WarehousesProps) {
  const router = useRouter();

  const {
    activeUnit,
    tenant,
  } = useContext(
    DashboardContext,
  );

  const resolvedEntityLabel =
    mode === "UNIT"
      ? activeUnit?.nama_unit ||
        entityLabel
      : entityLabel;

  const resolvedTenantName =
    tenant?.name?.trim() ||
    "Tenant";

  const {
    data,
    productUnits,
    loading,
    errorMessage,
    save,
    remove,
    clearError,
  } = useWarehouses({
    mode,
    entityId,
    fetchUrl,
    saveUrl,
  });

  // ===================================================
  // STATE
  // ===================================================

  const [openList, setOpenList] =
    useState(true);

  const [openDrawer, setOpenDrawer] =
    useState(false);

  const [editId, setEditId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<WarehouseFormData>(
      EMPTY_FORM,
    );

  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  const [openModal, setOpenModal] =
    useState(false);

  // ===================================================
  // DERIVED DATA
  // ===================================================

  const activeWarehouses =
    useMemo(
      () =>
        data.filter(
          (item) =>
            item.is_active !== false,
        ).length,
      [data],
    );

  const selectedDeleteItem =
    useMemo(
      () =>
        data.find(
          (item) =>
            item.id === deleteId,
        ),
      [data, deleteId],
    );

  // ===================================================
  // CREATE
  // ===================================================

  const openCreateForm =
    () => {
      clearError();

      setEditId(null);

      setForm({
        ...EMPTY_FORM,

        ...(mode === "TENANT"
          ? {
              tenant_id: entityId,
              unit_uuid: null,
            }
          : {
              tenant_id: null,
              unit_uuid: entityId,
            }),
      });

      setOpenDrawer(true);
    };

  // ===================================================
  // EDIT
  // ===================================================

  const openEditForm =
    (item: Warehouse) => {
      clearError();

      setEditId(item.id);

      setForm({
        tenant_id:
          item.tenant_id ?? null,

        unit_uuid:
          item.unit_uuid ?? null,

        kode:
          item.kode ?? "",

        nama:
          item.nama ?? "",

        description:
          item.description ?? "",

        kapasitas:
          item.kapasitas ?? "",

        suhu:
          item.suhu ?? "",

        productUnitId:
          item.product_unit_id ?? "",

        alamat:
          item.alamat ?? "",

        isActive:
          item.is_active !== false,
      });

      setOpenDrawer(true);
    };

  // ===================================================
  // CLOSE FORM
  // ===================================================

  const closeForm =
    () => {
      setOpenDrawer(false);
      setEditId(null);

      setForm({
        ...EMPTY_FORM,
      });
    };

  // ===================================================
  // FORM CHANGE
  // ===================================================

  const handleChange =
    (
      field: keyof WarehouseFormData,
      value: string | boolean,
    ) => {
      setForm((current) => ({
        ...current,
        [field]: value,
      }));
    };

  // ===================================================
  // SAVE
  // ===================================================

  const handleSave =
    async () => {
      const success =
        await save(
          form,
          editId,
        );

      if (success) {
        closeForm();
      }
    };

  // ===================================================
  // DELETE
  // ===================================================

  const openDeleteConfirm =
    (id: string) => {
      clearError();

      setDeleteId(id);
      setOpenModal(true);
    };

  const closeDeleteConfirm =
    () => {
      setOpenModal(false);
      setDeleteId(null);
    };

  const handleDelete =
    async () => {
      if (!deleteId) {
        return;
      }

      const success =
        await remove(deleteId);

      if (success) {
        closeDeleteConfirm();
      }
    };

  // ===================================================
  // BACK
  // ===================================================

  const handleBack =
    () => {
      if (backUrl) {
        router.push(backUrl);
        return;
      }

      router.back();
    };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        min-h-screen
        space-y-7
        px-3
        pb-32
        text-[var(--fg)]
        sm:px-4
      "
    >
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      {showHeader && (
        <PageHeader
          title={`Pengaturan ${itemLabel}`}
          subtitle={`Kelola ${itemLabel.toLowerCase()} untuk ${resolvedEntityLabel}`}
          icon={
            <WarehouseIcon
              size={20}
            />
          }
          gradient
          className="mt-6"
          actions={
            <ActionButton
              variant="secondary"
              icon={
                <ArrowLeft
                  size={16}
                />
              }
              onClick={handleBack}
            >
              Kembali
            </ActionButton>
          }
        />
      )}

      {/* =================================================
          ERROR
      ================================================= */}

      {errorMessage && (
        <GlassCard
          className="
            border
            border-red-500/20
            bg-red-500/5
            p-4
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div
              className="
                text-sm
                text-red-500
              "
            >
              {errorMessage}
            </div>

            <button
              type="button"
              onClick={clearError}
              className="
                text-xs
                font-medium
                text-red-500
                hover:underline
              "
            >
              Tutup
            </button>
          </div>
        </GlassCard>
      )}

      {/* =================================================
          WAREHOUSE LIST
      ================================================= */}

      <WarehouseList
        mode={mode}
        data={data}
        tenantName={
          mode === "TENANT"
            ? resolvedTenantName
            : null
        }
        openList={openList}
        onToggleList={() =>
          setOpenList(
            (value) =>
              !value,
          )
        }
        loading={loading}
        listTitle={`Daftar ${itemLabel}`}
        entityLabel={
          resolvedEntityLabel
        }
        emptyTitle={`Belum ada ${itemLabel.toLowerCase()}`}
        emptyDescription={`Belum ada data ${itemLabel.toLowerCase()} untuk ${resolvedEntityLabel}.`}
        productUnits={
          productUnits
        }
        onAdd={
          openCreateForm
        }
        onEdit={
          openEditForm
        }
        onDelete={
          openDeleteConfirm
        }
      />

      {/* =================================================
          FORM
      ================================================= */}

      <WarehouseForm
        mode={mode}
        open={openDrawer}
        onClose={closeForm}
        loading={loading}
        editId={editId}
        form={form}
        productUnits={
          productUnits
        }
        onChange={
          handleChange
        }
        onSave={
          handleSave
        }
      />

      {/* =================================================
          DELETE CONFIRMATION
      ================================================= */}

      <WarehouseConfirmModal
        open={openModal}
        onClose={
          closeDeleteConfirm
        }
        loading={loading}
        actionType="delete"
        warehouseName={
          selectedDeleteItem?.nama
        }
        onConfirm={
          handleDelete
        }
      />
    </div>
  );
}