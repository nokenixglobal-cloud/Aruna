//===================================================================
// apps\web\app\dashboard\(company)\keuangan\anggaran\components\RevisionConfirmModal.tsx
//===================================================================

"use client";

import { Sparkles } from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";

/* =====================================================
   TYPES
===================================================== */

interface RevisionConfirmModalProps {
  open: boolean;
  saving: boolean;
  password: string;

  onClose: () => void;

  onPasswordChange: (
    value: string,
  ) => void;

  onConfirm: () => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function RevisionConfirmModal({
  open,
  saving,
  password,
  onClose,
  onPasswordChange,
  onConfirm,
}: RevisionConfirmModalProps) {
  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Konfirmasi Revisi Anggaran"
    >
      <div className="space-y-5">
        {/* =================================================
            INFORMATION
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--primary)]/15
            bg-[var(--brand-primary-soft)]
            p-4
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--primary)]
                text-[var(--primary-foreground)]
              "
            >
              <Sparkles size={16} />
            </div>

            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Konfirmasi revisi
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Masukkan password owner
                untuk membuat versi baru
                anggaran.
              </p>
            </div>
          </div>
        </div>

        {/* =================================================
            PASSWORD
        ================================================= */}

        <TextInput
          type="password"
          label="Password Owner"
          placeholder="Masukkan password owner"
          value={password}
          onChange={(value) =>
            onPasswordChange(
              String(value),
            )
          }
        />

        {/* =================================================
            ACTIONS
        ================================================= */}

        <div
          className="
            flex
            flex-col-reverse
            gap-2
            border-t
            border-[var(--border-soft)]
            pt-4
            sm:flex-row
            sm:justify-end
          "
        >
          <ActionButton
            variant="outline"
            disabled={saving}
            onClick={onClose}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            loading={saving}
            disabled={
              !password.trim() ||
              saving
            }
            onClick={onConfirm}
          >
            Konfirmasi & Simpan
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}