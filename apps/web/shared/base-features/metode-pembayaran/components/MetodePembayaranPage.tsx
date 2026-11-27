//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\components\MetodePembayaranPage.tsx
//===============================================================================

"use client";

import {
  ArrowLeft,
  CreditCard,
} from "lucide-react";

import { useState } from "react";
import { useRouter } from "next/navigation";

import PageHeader
  from "@/components/ui/common/PageHeader";

import ActionButton
  from "@/components/ui/buttons/ActionButton";

import Drawer
  from "@/components/Drawer";

import MetodePembayaranForm
  from "./MetodePembayaranForm";

import MetodePembayaranList
  from "./MetodePembayaranList";

import MetodePembayaranConfirmModal
  from "./MetodePembayaranConfirmModal";

import useMetodePembayaran
  from "../hooks/useMetodePembayaran";

import type {
  MetodePembayaran,
  MetodePembayaranPageProps,
} from "../types/metode-pembayaran.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function MetodePembayaranPage({
  mode,
  companyId,
  tenantId,
}: MetodePembayaranPageProps) {
  const router =
    useRouter();

  const [detailItem, setDetailItem] =
    useState<MetodePembayaran | null>(null);

  const payment =
    useMetodePembayaran(
      mode,
    );

  /* =====================================================
     LIST OPEN
  ===================================================== */

  const [
    listOpen,
    setListOpen,
  ] = useState(true);

  /* =====================================================
     SCOPE
  ===================================================== */

  const scopeLabel =
    mode === "TENANT"
      ? "Tenant"
      : mode === "SYSTEM"
        ? "System"
        : "Perusahaan";

  const pageTitle =
    mode === "TENANT"
      ? "Metode Pembayaran Tenant"
      : mode === "SYSTEM"
        ? "Metode Pembayaran System"
        : "Metode Pembayaran";

  const pageSubtitle =
    mode === "TENANT"
      ? "Kelola daftar metode pembayaran tenant."
      : mode === "SYSTEM"
        ? "Kelola daftar metode pembayaran system."
        : "Kelola daftar metode pembayaran perusahaan.";

  /* =====================================================
     CLOSE CONFIRM MODAL
  ===================================================== */

  const closeConfirmModal =
    () => {
      payment.setOpenModal(
        false,
      );

      payment.setAction(
        null,
      );

      payment.setSelected(
        null,
      );
    };

  /* =====================================================
     CREATE
  ===================================================== */

  const handleCreate =
    () => {
      payment.openCreate();
    };

  /* =====================================================
     DELETE
  ===================================================== */

  const handleDelete =
    (
      item:
        typeof payment.items[number],
    ) => {
      payment.setSelected(
        item,
      );

      payment.setAction(
        "delete",
      );

      payment.setOpenModal(
        true,
      );
    };

  /* =====================================================
     TOGGLE
  ===================================================== */

  const handleToggle =
    (
      item:
        typeof payment.items[number],
    ) => {
      payment.setSelected(
        item,
      );

      payment.setAction(
        "toggle",
      );

      payment.setOpenModal(
        true,
      );
    };

  /* =====================================================
     DETAIL
  ===================================================== */

  const handleDetail = (item: MetodePembayaran) => {
    setDetailItem(item);
  };

  /* =====================================================
     CONFIRM ACTION
  ===================================================== */

  const handleConfirm =
    async () => {
      if (
        !payment.selected ||
        !payment.action
      ) {
        return;
      }

      if (
        payment.action ===
        "delete"
      ) {
        await payment.remove(
          payment.selected.id,
        );

        return;
      }

      await payment.toggle(
        payment.selected.id,
        !payment.selected.isActive,
      );
    };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <PageHeader
        title={
          pageTitle
        }
        subtitle={
          pageSubtitle
        }
        className="mt-6"
        icon={
          CreditCard
        }
        actions={
          <ActionButton
            variant="outline"
            icon={
              ArrowLeft
            }
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ==========================================
          LIST
      ========================================== */}

      {payment.loading ? (
        <div
          className="
            py-12
            text-center
            text-sm
            text-[var(--muted)]
          "
        >
          Memuat metode pembayaran...
        </div>
      ) : (
        <MetodePembayaranList
          items={
            payment.items
          }
          mode={
            mode
          }
          open={
            listOpen
          }
          onToggle={() =>
            setListOpen(
              (prev) =>
                !prev,
            )
          }
          onCreate={
            handleCreate
          }
          onEdit={
            payment.openEdit
          }
          onDelete={
            handleDelete
          }
          onToggleItem={
            handleToggle
          }
          onDetail={
            handleDetail
          }
        />
      )}

      {/* ==========================================
          FORM DRAWER
      ========================================== */}

      <Drawer
        open={
          payment.openForm
        }
        onClose={
          payment.closeForm
        }
        title={
          payment.selected
            ? "Edit Metode Pembayaran"
            : "Tambah Metode Pembayaran"
        }
        description={
          payment.selected
            ? `Perbarui informasi metode pembayaran ${scopeLabel.toLowerCase()}.`
            : `Masukkan informasi metode pembayaran baru untuk ${scopeLabel.toLowerCase()}.`
        }
        size="md"
        contentClassName="
          px-4
          pb-6
          pt-4
          sm:px-5
        "
      >
        <MetodePembayaranForm
          form={
            payment.form
          }
          mode={
            mode
          }
          loading={
            payment.loading
          }
          availableTypeOptions={
            payment.availableTypeOptions
          }
          units={
            payment.units
          }
          onChange={
            payment.updateField
          }
          onSubmit={
            payment.submit
          }
          onCancel={
            payment.closeForm
          }
        />
      </Drawer>

      {/* ==========================================
          DETAIL DRAWER
      ========================================== */}

      <Drawer
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Metode Pembayaran"
        description="Informasi metode pembayaran yang tersimpan pada scope ini."
        size="md"
        contentClassName="px-4 pb-6 pt-4 sm:px-5"
      >
        {detailItem && (
          <dl className="divide-y divide-[var(--border-soft)] rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4">
            <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.3fr)] gap-4 py-4">
              <dt className="text-sm text-[var(--text-soft)]">Nama metode</dt>
              <dd className="break-words text-right text-sm font-semibold text-[var(--fg)]">{detailItem.name || "—"}</dd>
            </div>
            <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.3fr)] gap-4 py-4">
              <dt className="text-sm text-[var(--text-soft)]">Tipe</dt>
              <dd className="text-right text-sm font-medium text-[var(--fg)]">
                {payment.typeOptions.find((option) => option.value.toUpperCase() === detailItem.type.toUpperCase())?.label ?? detailItem.type ?? "—"}
              </dd>
            </div>
            <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.3fr)] gap-4 py-4">
              <dt className="text-sm text-[var(--text-soft)]">Scope</dt>
              <dd className="text-right text-sm font-medium text-[var(--fg)]">{scopeLabel}</dd>
            </div>
            {mode === "COMPANY" && (
              <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.3fr)] gap-4 py-4">
                <dt className="text-sm text-[var(--text-soft)]">Unit usaha</dt>
                <dd className="text-right text-sm font-medium text-[var(--fg)]">
                  {(detailItem.unitUuids ?? []).map((uuid) => payment.units.find((unit) => unit.unitUuid === uuid)?.unitName ?? uuid).join(", ") || "Semua / belum ditentukan"}
                </dd>
              </div>
            )}
            <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.3fr)] gap-4 py-4">
              <dt className="text-sm text-[var(--text-soft)]">Status</dt>
              <dd className={`text-right text-sm font-semibold ${detailItem.isActive ? "text-emerald-600" : "text-[var(--text-soft)]"}`}>
                {detailItem.isActive ? "Aktif" : "Nonaktif"}
              </dd>
            </div>
            <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.3fr)] gap-4 py-4">
              <dt className="text-sm text-[var(--text-soft)]">Keterangan</dt>
              <dd className="whitespace-pre-wrap break-words text-right text-sm text-[var(--fg)]">{detailItem.description || "Tidak ada keterangan."}</dd>
            </div>
          </dl>
        )}
      </Drawer>
      {/* ==========================================
          CONFIRM MODAL
      ========================================== */}

      <MetodePembayaranConfirmModal
        open={
          payment.openModal
        }
        onClose={
          closeConfirmModal
        }
        onConfirm={
          handleConfirm
        }
        paymentMethod={
          payment.selected
        }
        action={
          payment.action
        }
        loading={
          payment.loading
        }
      />
    </div>
  );
}
