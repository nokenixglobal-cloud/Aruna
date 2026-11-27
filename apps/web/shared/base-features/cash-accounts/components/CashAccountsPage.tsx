//======================================================
// apps\web\shared\base-features\cash-accounts\components\CashAccountsPage.tsx
//======================================================

"use client";

import { useState } from "react";
import { ArrowLeft, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import { useDashboard } from "@/app/dashboard/_core";

import CashAccountsForm from "./CashAccountsForm";
import CashAccountsList from "./CashAccountsList";
import CashAccountsConfirmModal from "./CashAccountsConfirmModal";

import useCashAccounts from "../hooks/useCashAccounts";

import type {
  CashAccountsPageProps,
} from "../types/cash-account.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function CashAccountsPage({
  mode,
}: CashAccountsPageProps) {
  const router = useRouter();
  const { company, tenant, user } = useDashboard();
  const cash = useCashAccounts(mode);

  const [listOpen, setListOpen] = useState(true);

  /* ===================================================
     SCOPE
  =================================================== */

  const scopeLabel =
    mode === "TENANT"
      ? "Tenant"
      : mode === "SYSTEM"
        ? "System"
        : "Perusahaan";

  const ownerName =
    mode === "SYSTEM"
      ? "Company System"
      : mode === "TENANT"
        ? tenant?.name?.trim() || "Tenant"
        : company?.company_name?.trim() ||
          user?.company?.company_name?.trim() ||
          "Company";

  const pageTitle =
    mode === "TENANT"
      ? "Akun Kas / Rekening Tenant"
      : mode === "SYSTEM"
        ? "Akun Kas / Rekening System"
        : "Akun Kas / Rekening";

  const pageSubtitle =
    mode === "TENANT"
      ? "Kelola daftar akun kas dan rekening tenant."
      : mode === "SYSTEM"
        ? "Kelola daftar akun kas dan rekening system."
        : "Kelola daftar akun kas dan rekening perusahaan.";

  /* ===================================================
     CONFIRM MODAL
  =================================================== */

  const closeConfirmModal = () => {
    cash.setOpenModal(false);
    cash.setAction(null);
    cash.setSelected(null);
  };

  /* ===================================================
     CREATE
  =================================================== */

  const handleCreate = () => {
    cash.openCreate();
  };

  /* ===================================================
     DELETE
  =================================================== */

  const handleDelete = (
    item: typeof cash.accounts[number],
  ) => {
    cash.setSelected(item);
    cash.setAction("delete");
    cash.setOpenModal(true);
  };

  /* ===================================================
     TOGGLE
  =================================================== */

  const handleToggle = (
    item: typeof cash.accounts[number],
  ) => {
    cash.setSelected(item);
    cash.setAction("toggle");
    cash.setOpenModal(true);
  };

  /* ===================================================
     CONFIRM ACTION
  =================================================== */

  const handleConfirm = async () => {
    if (!cash.selected || !cash.action) {
      return;
    }

    if (cash.action === "delete") {
      await cash.remove(cash.selected.id);
      return;
    }

    await cash.toggle(
      cash.selected.id,
      !cash.selected.isActive,
    );
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div className="space-y-6 px-2 pb-24">
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        icon={CreditCard}
        className="mt-6"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* =================================================
          ACCOUNT LIST
      ================================================= */}

      {cash.loading ? (
        <div
          className="
            py-12
            text-center
            text-sm
            text-[var(--text-muted)]
          "
        >
          Memuat akun kas...
        </div>
      ) : (
        <CashAccountsList
          items={cash.accounts}
          mode={mode}
          ownerName={ownerName}
          open={listOpen}
          onToggleList={() =>
            setListOpen((value) => !value)
          }
          onCreate={handleCreate}
          onEdit={cash.openEdit}
          onDelete={handleDelete}
          onToggleItem={handleToggle}
        />
      )}

      {/* =================================================
          FORM DRAWER
      ================================================= */}

      <Drawer
        open={cash.openForm}
        onClose={cash.closeForm}
        title={
          cash.selected
            ? "Edit Akun Kas"
            : "Tambah Akun Kas"
        }
        description={
          cash.selected
            ? `Perbarui informasi akun kas atau rekening ${scopeLabel.toLowerCase()}.`
            : `Masukkan informasi akun kas atau rekening baru untuk ${scopeLabel.toLowerCase()}.`
        }
        size="md"
        contentClassName="
          px-4
          pb-6
          pt-4
          sm:px-5
        "
        footer={
          <div className="flex gap-2">
            <ActionButton
              variant="outline"
              className="flex-1 justify-center"
              disabled={
                cash.loading ||
                cash.uploadingLogo
              }
              onClick={cash.closeForm}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="primary"
              className="flex-1 justify-center"
              loading={cash.loading}
              disabled={
                cash.loading ||
                cash.uploadingLogo
              }
              onClick={cash.submit}
            >
              {cash.selected
                ? "Update Akun Kas"
                : "Simpan Akun Kas"}
            </ActionButton>
          </div>
        }
      >
        <CashAccountsForm
          form={cash.form}
          mode={mode}
          units={cash.units}
          loading={cash.loading}
          uploadingLogo={cash.uploadingLogo}
          accountTypes={cash.accountTypes}
          onChange={cash.updateField}
          onUploadLogo={cash.uploadLogo}
        />
      </Drawer>

      {/* =================================================
          CONFIRMATION MODAL
      ================================================= */}

      <CashAccountsConfirmModal
        open={cash.openModal}
        onClose={closeConfirmModal}
        onConfirm={handleConfirm}
        account={cash.selected}
        action={cash.action}
        loading={cash.loading}
      />
    </div>
  );
}

