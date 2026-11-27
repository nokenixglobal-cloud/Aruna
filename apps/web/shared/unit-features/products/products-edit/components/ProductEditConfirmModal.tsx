// ===================================================
// apps/web/shared/unit-features/products/products-edit/components/ProductEditConfirmModal.tsx
// ===================================================

"use client";

import {
  AlertTriangle,
  Check,
  Loader2,
  PackageCheck,
  X,
} from "lucide-react";

type ProductEditConfirmModalProps = {
  open: boolean;
  loading?: boolean;

  productName: string;
  productTypeName?: string;
  categoryName?: string;

  onClose: () => void;
  onConfirm: () => void;
};

export default function ProductEditConfirmModal({
  open,
  loading = false,
  productName,
  productTypeName,
  categoryName,
  onClose,
  onConfirm,
}: ProductEditConfirmModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-black/45
        p-4
        backdrop-blur-sm
      "
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-edit-confirm-title"
    >
      <div
        className="
          w-full
          max-w-lg
          overflow-hidden
          rounded-3xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          shadow-[0_24px_80px_rgba(15,23,42,0.18)]
        "
      >
        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            flex
            items-start
            justify-between
            gap-4
            border-b
            border-[var(--border-soft)]
            p-6
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <PackageCheck size={21} />
            </div>

            <div>
              <h2
                id="product-edit-confirm-title"
                className="
                  text-base
                  font-bold
                  text-[var(--fg)]
                "
              >
                Simpan Perubahan?
              </h2>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Pastikan perubahan informasi produk
                sudah benar sebelum melanjutkan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Tutup"
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-lg
              text-[var(--text-soft)]
              transition-colors
              hover:bg-[var(--surface-soft)]
              hover:text-[var(--fg)]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X size={17} />
          </button>
        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="space-y-5 p-6">
          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <p
              className="
                text-[10px]
                font-medium
                text-[var(--text-soft)]
              "
            >
              Nama Produk
            </p>

            <p
              className="
                mt-1
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              {productName || "-"}
            </p>

            {(categoryName ||
              productTypeName) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {categoryName && (
                  <SummaryBadge>
                    {categoryName}
                  </SummaryBadge>
                )}

                {productTypeName && (
                  <SummaryBadge>
                    {productTypeName}
                  </SummaryBadge>
                )}
              </div>
            )}
          </div>

          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-amber-200
              bg-amber-50
              p-4
              text-amber-800
            "
          >
            <AlertTriangle
              size={17}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="text-xs font-semibold">
                Periksa kembali perubahan produk
              </p>

              <p
                className="
                  mt-1
                  text-[11px]
                  leading-5
                  text-amber-700
                "
              >
                Perubahan akan disimpan ke sistem.
                Pastikan data produk sudah sesuai
                sebelum menyimpan.
              </p>
            </div>
          </div>
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}

        <div
          className="
            flex
            items-center
            justify-end
            gap-2
            border-t
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-6
            py-4
          "
        >
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="
              inline-flex
              h-10
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-4
              text-xs
              font-semibold
              text-[var(--fg)]
              transition-colors
              hover:bg-[var(--surface-soft)]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Batal
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="
              inline-flex
              h-10
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-[var(--brand-primary)]
              px-5
              text-xs
              font-semibold
              text-white
              shadow-sm
              transition-all
              hover:brightness-95
              active:scale-[0.98]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {loading ? (
              <>
                <Loader2
                  size={15}
                  className="animate-spin"
                />

                Menyimpan...
              </>
            ) : (
              <>
                <Check size={15} />

                Ya, Simpan Perubahan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================================================
   SUMMARY BADGE
=================================================== */

function SummaryBadge({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <span
      className="
        inline-flex
        items-center
        rounded-lg
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        px-2.5
        py-1.5
        text-[10px]
        font-medium
        text-[var(--text-soft)]
      "
    >
      {children}
    </span>
  );
}