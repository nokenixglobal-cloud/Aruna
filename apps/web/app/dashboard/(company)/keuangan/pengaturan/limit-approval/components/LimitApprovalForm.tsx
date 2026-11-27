//======================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\components\LimitApprovalForm.tsx
//======================================================

"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import Drawer from "@/components/Drawer";

import ActionButton
  from "@/components/ui/buttons/ActionButton";

import TextInput
  from "@/components/ui/forms/TextInput";

import TextAreaInput
  from "@/components/ui/forms/TextAreaInput";

import SearchableSelect
  from "@/components/ui/forms/SearchableSelect";

import type {
  CompanyRoleOption,
  LimitApprovalFormData,
} from "../types/limit-approval.types";

/* =====================================================
   PROPS
===================================================== */

interface LimitApprovalFormProps {
  open: boolean;

  form: LimitApprovalFormData;

  roles: CompanyRoleOption[];

  loading: boolean;

  loadingRoles?: boolean;

  rolesError?: string | null;

  onRetryRoles: () => void;

  onChange: <
    K extends keyof LimitApprovalFormData
  >(
    field: K,
    value: LimitApprovalFormData[K],
  ) => void;

  onSubmit: () => void | Promise<void>;

  onClose: () => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function LimitApprovalForm({
  open,
  form,
  roles,
  loading,
  loadingRoles = false,
  rolesError,
  onRetryRoles,
  onChange,
  onSubmit,
  onClose,
}: LimitApprovalFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setSubmitError(null);
    try {
      await onSubmit();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Limit approval gagal disimpan. Coba lagi.",
      );
    }
  };

  /* ===================================================
     ROLE OPTIONS
  =================================================== */

  const roleOptions =
    roles.map((item) => ({
      value: item.id,
      label: item.name,
    }));

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      title="Limit Approval Pengeluaran"
      description="Tentukan jabatan approver berdasarkan batas nominal Pengeluaran."
      size="md"
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      footer={
        <div className="grid w-full grid-cols-2 gap-2">
          <ActionButton
            fullWidth
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Batal
          </ActionButton>
          <ActionButton
            fullWidth
            variant="primary"
            icon={CheckCircle2}
            onClick={() => void handleSubmit()}
            loading={loading}
            disabled={
              loading ||
              loadingRoles ||
              Boolean(rolesError) ||
              roles.length === 0 ||
              !form.role_id ||
              !form.nominal ||
              form.nominal <= 0
            }
          >
            {loading ? "Menyimpan..." : "Simpan Limit"}
          </ActionButton>
        </div>
      }
      contentClassName="
        px-4
        pb-6
        pt-4
        sm:px-5
      "
    >
      <div className="space-y-5">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* =================================================
            INFO
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--primary)]/15
            bg-[var(--brand-primary-soft)]
            px-4
            py-3
          "
        >
          <p
            className="
              text-xs
              font-semibold
              text-[var(--fg)]
            "
          >
            Pengaturan Limit Approval
          </p>

          <p
            className="
              mt-1
              text-[10px]
              leading-5
              text-[var(--text-soft)]
            "
          >
            Setiap jabatan dapat menyetujui Pengeluaran sampai batas nominal yang ditentukan. Sistem memilih jabatan dengan batas terendah yang masih mencukupi.
          </p>
        </div>

        {/* =================================================
            FORM
        ================================================= */}

        <div className="space-y-4">

          {/* =================================================
              ROLE
          ================================================= */}

          {rolesError && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3">
              <div className="flex min-w-0 items-start gap-2 text-xs text-[var(--danger)]">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{rolesError}</span>
              </div>
              <ActionButton
                variant="outline"
                size="xs"
                icon={RefreshCw}
                disabled={loadingRoles}
                loading={loadingRoles}
                onClick={onRetryRoles}
              >
                Muat ulang
              </ActionButton>
            </div>
          )}

          <SearchableSelect
            label="Jabatan Approv"
            placeholder={
              loadingRoles
                ? "Memuat jabatan..."
                : "Pilih Jabatan"
            }
            searchPlaceholder="Cari jabatan..."
            emptyMessage="Jabatan tidak ditemukan"
            value={form.role_id}
            options={roleOptions}
            disabled={
              loading ||
              loadingRoles ||
              Boolean(rolesError)
            }
            onChange={(value) =>
              onChange(
                "role_id",
                String(value),
              )
            }
          />

          {/* =================================================
              NOMINAL
          ================================================= */}

          <TextInput
            label="Batas Maksimum Pengeluaran"
            prefix="Rp"
            placeholder="0"
            format="thousand"
            inputMode="numeric"
            className="text-right tabular-nums"
            value={form.nominal > 0 ? String(form.nominal) : ""}
            disabled={loading}
            onChange={(value) =>
              onChange("nominal", Number(value) || 0)
            }
          />

          {/* =================================================
              KETERANGAN
          ================================================= */}

          <TextAreaInput
            label="Keterangan (opsional)"
            placeholder="Keterangan limit approval..."
            value={form.keterangan}
            disabled={loading}
            onChange={(value) =>
              onChange(
                "keterangan",
                String(value),
              )
            }
          />
        </div>

      </div>
    </Drawer>
  );
}
