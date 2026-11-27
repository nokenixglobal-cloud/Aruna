"use client";

//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductConfirmModal.tsx
//====================================================================================

import {
  Globe2,
  Package,
  Power,
  Trash2,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SmartImage from "@/components/ui/common/SmartImage";

import type {
  ConfirmAction,
  ProductItem,
  ProductVariant,
} from "../types/product.types";

interface ProductConfirmModalProps {
  open: boolean;
  target: ProductItem | null;
  variant?: ProductVariant | null;
  action: ConfirmAction;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ProductConfirmModal({
  open,
  target,
  variant = null,
  action,
  loading,
  onClose,
  onConfirm,
}: ProductConfirmModalProps) {
  const isVariant = Boolean(variant);

  const displayName = isVariant
    ? variant?.name || "-"
    : target?.name || "-";

  const imageUrl = isVariant
    ? undefined
    : target?.image_url;

  const isDelete = action === "delete";

  const isPublish =
    action === "publish";

  const isUnpublish =
    action === "unpublish";

  const isToggle =
    action === "toggle";

  const isCurrentlyActive =
    isVariant
      ? variant?.is_active !== false
      : target?.is_active !== false;

  const title = isDelete
    ? isVariant
      ? "Hapus Variant"
      : "Hapus Produk"
    : isPublish
      ? isVariant
        ? "Publish Variant"
        : "Publish Produk"
      : isUnpublish
        ? isVariant
          ? "Unpublish Variant"
          : "Unpublish Produk"
        : isToggle
          ? isCurrentlyActive
            ? isVariant
              ? "Nonaktifkan Variant"
              : "Nonaktifkan Produk"
            : isVariant
              ? "Aktifkan Variant"
              : "Aktifkan Produk"
          : isVariant
            ? "Ubah Status Variant"
            : "Ubah Status Produk";

  const subtitle = isDelete
    ? isVariant
      ? "Pastikan Anda yakin ingin menghapus variant ini."
      : "Pastikan Anda yakin ingin menghapus produk ini."
    : isPublish
      ? "Produk akan dipublikasikan ke katalog."
      : isUnpublish
        ? "Produk akan ditarik dari publikasi katalog."
        : isToggle
          ? isCurrentlyActive
            ? "Produk akan dinonaktifkan."
            : "Produk akan diaktifkan kembali."
          : isVariant
            ? "Pastikan Anda yakin ingin mengubah status variant ini."
            : "Pastikan Anda yakin ingin mengubah status produk ini.";

  const confirmLabel = isDelete
    ? isVariant
      ? "Hapus Variant"
      : "Hapus Produk"
    : isPublish
      ? "Publish"
      : isUnpublish
        ? "Unpublish"
        : isToggle
          ? isCurrentlyActive
            ? "Nonaktifkan"
            : "Aktifkan"
          : "Konfirmasi";

  return (
    <BaseModal
      key={
        variant?.id ||
        target?.id ||
        "closed"
      }
      open={open}
      title={title}
      subtitle={subtitle}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
    >
      <div className="space-y-5">
        {(target || variant) && (
          <div
            className="
              flex
              items-center
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <div
              className="
                h-12
                w-12
                shrink-0
                overflow-hidden
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
              "
            >
              {imageUrl ? (
                <SmartImage
                  src={imageUrl}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[var(--text-soft)]">
                  <Package size={19} />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-[11px] text-[var(--text-soft)]">
                {isVariant
                  ? "Variant"
                  : "Produk"}
              </p>

              <p className="mt-0.5 truncate text-sm font-semibold text-[var(--fg)]">
                {displayName}
              </p>
            </div>
          </div>
        )}

        {isDelete && (
          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-red-200/60
              bg-red-50/60
              p-4
              dark:border-red-900/50
              dark:bg-red-950/20
            "
          >
            <Trash2
              size={17}
              className="mt-0.5 shrink-0 text-red-500"
            />

            <p className="text-xs leading-5 text-red-700/80 dark:text-red-300/80">
              {isVariant
                ? "Variant yang dihapus akan dihapus secara permanen dan tidak dapat dikembalikan."
                : "Produk yang dihapus akan dihapus secara permanen dan tidak dapat dikembalikan."}
            </p>
          </div>
        )}

        {(isPublish ||
          isUnpublish ||
          isToggle) && (
          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            {isPublish ||
            isUnpublish ? (
              <Globe2
                size={17}
                className="mt-0.5 shrink-0 text-[var(--text-soft)]"
              />
            ) : (
              <Power
                size={17}
                className="mt-0.5 shrink-0 text-[var(--text-soft)]"
              />
            )}

            <p className="text-xs leading-5 text-[var(--text-soft)]">
              {isPublish
                ? "Pastikan data produk sudah lengkap sebelum dipublikasikan."
                : isUnpublish
                  ? "Produk tidak akan tampil sebagai produk yang dipublikasikan."
                  : isCurrentlyActive
                    ? "Produk akan dinonaktifkan dan tidak dapat digunakan sementara."
                    : "Produk akan diaktifkan kembali."}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <ActionButton
            variant="outline"
            disabled={loading}
            onClick={onClose}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant={
              isDelete
                ? "destructive"
                : "primary"
            }
            loading={loading}
            disabled={loading}
            onClick={onConfirm}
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