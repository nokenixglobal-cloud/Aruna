//====================================================================
// apps\web\shared\base-features\supplier\components\SuppliersPage.tsx
//====================================================================

"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Truck,
  Users,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import SupplierList from "./SupplierList";
import SupplierFormDrawer from "./SupplierFormDrawer";
import SupplierDetailDrawer from "./SupplierDetailDrawer";
import SupplierConfirmModal from "./SupplierConfirmModal";

import { useSuppliers } from "../hooks/useSuppliers";

import type {
  Supplier,
  SupplierFormData,
  SuppliersProps,
} from "../types/supplier.types";

export default function SuppliersPage({
  mode = "COMPANY",
  title,
  subtitle,
  showBackButton = true,
  onBack,
}: SuppliersProps) {
  const router = useRouter();

  const {
    data,
    loading,
    saving,
    deleting,
    activeCount,
    inactiveCount,
    save,
    remove,
  } = useSuppliers({
    mode,
  });

  const [openList, setOpenList] =
    useState(true);

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [
    editingSupplier,
    setEditingSupplier,
  ] = useState<Supplier | null>(null);

  const [
    detailSupplier,
    setDetailSupplier,
  ] = useState<Supplier | null>(null);

  const [
    deleteTarget,
    setDeleteTarget,
  ] = useState<Supplier | null>(null);

  const pageTitle =
    title || "Supplier";

  const pageSubtitle =
    subtitle ||
    (mode === "TENANT"
      ? "Kelola seluruh data supplier tenant secara terpusat."
      : "Kelola seluruh data supplier perusahaan secara terpusat.");

  const scopeLabel =
    mode === "TENANT"
      ? "Tenant"
      : "Perusahaan";

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    router.push(
      "/dashboard/business-partners",
    );
  };

  const handleCreate = () => {
    setEditingSupplier(null);
    setDrawerOpen(true);
  };

  const handleEdit = (
    supplier: Supplier,
  ) => {
    setEditingSupplier(supplier);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    if (saving) {
      return;
    }

    setDrawerOpen(false);
    setEditingSupplier(null);
  };

  const handleSave = async (
    values: SupplierFormData,
    documents: File[],
  ) => {
    try {
      await save(
        values,
        documents,
        editingSupplier?.supplier_uuid,
      );

      setDrawerOpen(false);
      setEditingSupplier(null);
    } catch {
      // Error sudah ditangani oleh useSuppliers.
    }
  };

  const handleDelete = (
    supplier: Supplier,
  ) => {
    setDeleteTarget(supplier);
  };

  const handleConfirmDelete =
    async () => {
      if (!deleteTarget) {
        return;
      }

      try {
        await remove(
          deleteTarget.supplier_uuid,
        );

        setDeleteTarget(null);
      } catch {
        // Error sudah ditangani oleh useSuppliers.
      }
    };

  const summary = useMemo(
    () => [
      {
        label: "Total Supplier",
        value: data.length,
        icon: Users,
        tone: "neutral" as const,
        description: "Seluruh supplier dalam cakupan ini.",
      },
      {
        label: "Aktif",
        value: activeCount,
        icon: CheckCircle2,
        tone: "success" as const,
        description: "Supplier yang dapat digunakan.",
      },
      {
        label: "Tidak Aktif",
        value: inactiveCount,
        icon: Building2,
        tone: "info" as const,
        description: "Supplier yang sementara tidak digunakan.",
      },
    ],
    [
      data.length,
      activeCount,
      inactiveCount,
    ],
  );

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      <PageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        icon={Truck}
        className="mt-3"
        actions={
          showBackButton ? (
            <ActionButton
              variant="secondary"
              icon={ArrowLeft}
              onClick={handleBack}
            >
              Kembali
            </ActionButton>
          ) : undefined
        }
      />

      <div
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-3
        "
      >
        {summary.map((item) => {
          return (
            <SummaryCard
              key={item.label}
              title={item.label}
              value={item.value}
              icon={item.icon}
              tone={item.tone}
              description={item.description}
              variant="glass"
            />
          );
        })}
      </div>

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
              text-sm
              text-[var(--text-soft)]
            "
          >
            Memuat data supplier...
          </div>
        </GlassCard>
      ) : (
        <SupplierList
          data={data}
          mode={mode}
          open={openList}
          onToggle={() =>
            setOpenList((value) => !value)
          }
          onDetail={(supplier) =>
            setDetailSupplier(supplier)
          }
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={handleCreate}
/>
      )}

      <SupplierFormDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        initialValue={
          editingSupplier
        }
        submitting={saving}
        onSubmit={handleSave}
      />

      <SupplierDetailDrawer
        open={Boolean(detailSupplier)}
        onClose={() =>
          setDetailSupplier(null)
        }
        supplier={detailSupplier}
      />

      <SupplierConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() =>
          setDeleteTarget(null)
        }
        onConfirm={
          handleConfirmDelete
        }
        supplier={deleteTarget}
        loading={deleting}
      />
    </div>
  );
}
