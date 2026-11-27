//=======================================================
// apps\web\shared\unit-features\showcases\Showcases.tsx
//=======================================================

"use client";

import {
  useContext,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Store,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import ShowcaseConfirmModal from "./components/ShowcaseConfirmModal";
import ShowcaseForm from "./components/ShowcaseForm";
import ShowcaseList from "./components/ShowcaseList";

import { useShowcases } from "./hooks/Showcases.hooks";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import type {
  Showcase,
  ShowcaseFormData,
  ShowcasesProps,
} from "./types/Showcases.types";

// =====================================================
// EMPTY FORM
// =====================================================

const EMPTY_FORM: ShowcaseFormData = {
  tenant_id: null,
  unit_uuid: null,

  warehouseId: "",
  nama: "",
  description: "",
  sortOrder: "0",
  isActive: true,
};

// =====================================================
// COMPONENT
// =====================================================

export default function Showcases({
  mode,
  showHeader = true,
  entityLabel,
  entityId,
  fetchUrl,
  saveUrl,
  backUrl,
  itemLabel = "Etalase",
}: ShowcasesProps) {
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
    warehouses,
    loading,
    errorMessage,
    save,
    remove,
    clearError,
  } = useShowcases({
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
    useState<ShowcaseFormData>(
      EMPTY_FORM,
    );

  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  const [openModal, setOpenModal] =
    useState(false);

  // ===================================================
  // DERIVED DATA
  // ===================================================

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
    (item: Showcase) => {
      clearError();

      setEditId(item.id);

      setForm({
        tenant_id:
          item.tenant_id ?? null,

        unit_uuid:
          item.unit_uuid ?? null,

        warehouseId:
          item.warehouse_id ?? "",

        nama:
          item.nama ?? "",
					
        description:
          item.description ?? "",

        sortOrder:
          String(
            item.sort_order ?? 0,
          ),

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
      field: keyof ShowcaseFormData,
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
            <Store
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
          SHOWCASE LIST
      ================================================= */}

      <ShowcaseList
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
        warehouses={
          warehouses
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

      <ShowcaseForm
        mode={mode}
        open={openDrawer}
        onClose={closeForm}
        loading={loading}
        editId={editId}
        form={form}
        warehouses={
          warehouses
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

      <ShowcaseConfirmModal
        open={openModal}
        onClose={
          closeDeleteConfirm
        }
        loading={loading}
        actionType="delete"
        showcaseName={
          selectedDeleteItem?.nama
        }
        onConfirm={
          handleDelete
        }
      />
    </div>
  );
}