//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\components\AssembledProductConfirmModal.tsx
//===============================================================================

"use client";

import {
  AlertTriangle,
  Globe2,
  Layers,
  Power,
  Trash2,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconWrapper from "@/components/ui/common/IconWrapper";

import type {
  AssembledProduct,
} from "../types/assembledProductsMaster.types";

/* ============================================================
   PROPS
============================================================ */

type AssembledProductConfirmModalProps = {
  target: AssembledProduct | null;

  action:
    | "publish"
    | "unpublish"
    | "toggle"
    | "delete"
    | null;

  loading?: boolean;

  onClose: () => void;
  onConfirm: () => void;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function AssembledProductConfirmModal({
  target,
  action,
  loading = false,
  onClose,
  onConfirm,
}: AssembledProductConfirmModalProps) {
  if (!target || !action) {
    return null;
  }

  const isPublish =
    action === "publish";

  const isUnpublish =
    action === "unpublish";

  const isToggle =
    action === "toggle";

  const isDelete =
    action === "delete";

  /* ==========================================================
     CONTENT
  ========================================================== */

  const title = isPublish
    ? "Publish Produk Rakitan"
    : isUnpublish
      ? "Unpublish Produk Rakitan"
      : isDelete
        ? "Hapus Produk Rakitan"
        : target.is_active === false
          ? "Aktifkan Produk Rakitan"
          : "Nonaktifkan Produk Rakitan";

  const description = isPublish
    ? "Produk rakitan akan dipublikasikan dan tersedia sebagai produk aktif di katalog."
    : isUnpublish
      ? "Produk rakitan akan ditarik dari publikasi katalog."
      : isDelete
        ? "Produk rakitan akan dihapus dari daftar produk."
        : target.is_active === false
          ? "Produk rakitan akan diaktifkan kembali."
          : "Produk rakitan akan dinonaktifkan.";

  const confirmLabel = isPublish
    ? "Publish"
    : isUnpublish
      ? "Unpublish"
      : isDelete
        ? "Hapus"
        : target.is_active === false
          ? "Aktifkan"
          : "Nonaktifkan";

  /* ==========================================================
     ICON
  ========================================================== */

  const icon = isPublish || isUnpublish
    ? Globe2
    : isDelete
      ? Trash2
      : isToggle
        ? Power
        : Layers;

  const iconVariant =
    isDelete
      ? "danger"
      : isUnpublish
        ? "warning"
        : "primary";

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <BaseModal
      open={true}
      title={title}
      subtitle={description}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
    >
      <div className="space-y-4">
        {/* ====================================================
            PRODUCT
        ==================================================== */}

        <div
          className="
            flex
            items-center
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-3
          "
        >
          <IconWrapper
            icon={icon}
            variant={iconVariant}
            size={17}
          />

          <div className="min-w-0">
            <p
              className="
                truncate
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              {target.name}
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              {description}
            </p>
          </div>
        </div>

        {/* ====================================================
            WARNING
        ==================================================== */}

        {(isPublish ||
          isUnpublish ||
          isDelete) && (
          <div
            className="
              flex
              gap-2.5
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-3
            "
          >
            <AlertTriangle
              size={16}
              className="
                mt-0.5
                shrink-0
                text-[var(--text-soft)]
              "
            />

            <p
              className="
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              {isPublish
                ? "Pastikan data produk rakitan sudah lengkap sebelum dipublikasikan."
                : isUnpublish
                  ? "Produk tidak akan tampil sebagai produk yang dipublikasikan."
                  : "Tindakan ini akan menghapus produk rakitan dari daftar."}
            </p>
          </div>
        )}

        {/* ====================================================
            ACTIONS
        ==================================================== */}

        <div
          className="
            flex
            justify-end
            gap-2
            border-t
            border-[var(--border-soft)]
            pt-4
          "
        >
          <ActionButton
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant={
              isDelete
                ? "destructive"
                : "primary"
            }
            disabled={loading}
            onClick={onConfirm}
            loading={loading}
          >
            {loading
              ? "Memproses..."
              : confirmLabel}
          </ActionButton>
        </div>
      </div>
    </BaseModal>
  );
}